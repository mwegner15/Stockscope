import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { API_BASE } from "@/lib/config";
import type { StockQuote, IncomeStatement } from "@/types/stock";

type Tab = "overview" | "filings" | "comps";

export default function StockScreen() {
  const { ticker } = useLocalSearchParams<{ ticker: string }>();
  const symbol = ticker.toUpperCase();
  const [tab, setTab] = useState<Tab>("overview");

  const { data: quote } = useQuery<StockQuote>({
    queryKey: ["quote", symbol],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/${symbol}/quote`).then((r) => r.json()),
    refetchInterval: 15_000,
  });

  const positive = (quote?.changesPercentage ?? 0) >= 0;

  return (
    <ScrollView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-3xl font-bold font-mono text-foreground">
          {quote ? `$${quote.price.toFixed(2)}` : "—"}
        </Text>
        <Text
          className={`text-base font-semibold mt-1 ${
            positive ? "text-green-500" : "text-red-500"
          }`}
        >
          {quote
            ? `${positive ? "+" : ""}$${quote.change.toFixed(2)} (${
                positive ? "+" : ""
              }${quote.changesPercentage.toFixed(2)}%)`
            : "—"}
        </Text>
        {quote && (
          <Text className="text-muted-foreground text-xs mt-1">{quote.name}</Text>
        )}
      </View>

      {/* Tabs */}
      <View className="flex-row border-b border-border px-4">
        {(["overview", "filings", "comps"] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            className={`mr-6 py-3 border-b-2 ${
              tab === t ? "border-primary" : "border-transparent"
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                tab === t ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {t === "overview" ? "Overview" : t === "filings" ? "Filings" : "Comps"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab content */}
      <View className="px-4 py-4">
        {tab === "overview" && <OverviewTab ticker={symbol} quote={quote} />}
        {tab === "filings" && <FilingsTab ticker={symbol} />}
        {tab === "comps" && <CompsTab ticker={symbol} />}
      </View>
    </ScrollView>
  );
}

function OverviewTab({ ticker, quote }: { ticker: string; quote?: StockQuote }) {
  const { data: fin } = useQuery<{ income: IncomeStatement[] }>({
    queryKey: ["financials", ticker],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/${ticker}/financials`).then((r) => r.json()),
    staleTime: 5 * 60_000,
  });

  const income = fin?.income ?? [];
  const latest = income[0];

  const marketCap = quote?.marketCap ?? 0;
  const netDebt = latest?.netDebt ?? 0;
  const ev = marketCap + netDebt;
  const revenue = latest?.revenue ?? 0;
  const ebit = latest?.operatingIncome ?? 0;

  const fmt = (n: number) => {
    if (Math.abs(n) >= 1e12) return `$${(n / 1e12).toFixed(1)}T`;
    if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
    if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    return `$${n.toFixed(0)}`;
  };

  const fmtPct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
  const calcGrowth = (cur: number, prev: number) =>
    prev ? ((cur - prev) / Math.abs(prev)) * 100 : null;

  return (
    <View className="space-y-4">
      {/* Valuation */}
      <View className="bg-card border border-border rounded-xl p-4">
        <Text className="font-semibold text-foreground mb-3">Valuation</Text>
        {[
          { label: "Market Cap", value: fmt(marketCap) },
          { label: "Net Debt", value: netDebt ? fmt(netDebt) : "—" },
          { label: "Enterprise Value", value: fmt(ev), bold: true },
          { label: "EV / Revenue", value: revenue > 0 ? `${(ev / revenue).toFixed(1)}x` : "N/A" },
          { label: "EV / EBIT", value: ebit > 0 ? `${(ev / ebit).toFixed(1)}x` : "N/A" },
          { label: "P/E", value: quote?.pe ? `${quote.pe.toFixed(1)}x` : "N/A" },
        ].map((row) => (
          <View key={row.label} className="flex-row justify-between py-1.5">
            <Text className="text-muted-foreground text-sm">{row.label}</Text>
            <Text className={`font-mono text-sm ${row.bold ? "font-bold text-foreground" : "text-foreground"}`}>
              {row.value}
            </Text>
          </View>
        ))}
      </View>

      {/* Financials */}
      {income.length > 0 && (
        <View className="bg-card border border-border rounded-xl p-4">
          <Text className="font-semibold text-foreground mb-3">
            Income Statement (Annual)
          </Text>
          <View className="flex-row justify-between mb-2">
            <Text className="text-muted-foreground text-xs w-28">Metric</Text>
            {income.slice(0, 3).map((y) => (
              <Text key={y.date} className="text-muted-foreground text-xs text-right">
                {y.date.slice(0, 4)}
              </Text>
            ))}
          </View>

          {[
            { label: "Revenue", key: "revenue" as keyof IncomeStatement },
            { label: "Gross Profit", key: "grossProfit" as keyof IncomeStatement },
            { label: "EBIT", key: "operatingIncome" as keyof IncomeStatement },
          ].map(({ label, key }) => (
            <View key={label}>
              <View className="flex-row justify-between py-1.5 border-t border-border/50">
                <Text className="text-foreground text-sm w-28">{label}</Text>
                {income.slice(0, 3).map((y) => (
                  <Text key={y.date} className="text-foreground font-mono text-sm text-right">
                    {fmt(y[key] as number)}
                  </Text>
                ))}
              </View>
              <View className="flex-row justify-between pb-1.5">
                <Text className="text-muted-foreground text-xs w-28 pl-2">YoY</Text>
                {income.slice(0, 3).map((y, i) => {
                  const g = i < income.length - 1 ? calcGrowth(y[key] as number, income[i + 1][key] as number) : null;
                  return (
                    <Text
                      key={y.date}
                      className={`text-xs font-mono text-right ${
                        g === null ? "text-muted-foreground" : g >= 0 ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {g !== null ? fmtPct(g) : "—"}
                    </Text>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function FilingsTab({ ticker }: { ticker: string }) {
  const [view, setView] = useState<"filings" | "press">("filings");

  const { data: filings, isLoading: lf } = useQuery({
    queryKey: ["filings", ticker],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/${ticker}/filings`).then((r) => r.json()),
    enabled: view === "filings",
    staleTime: 5 * 60_000,
  });

  const { data: press, isLoading: lp } = useQuery({
    queryKey: ["press", ticker],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/${ticker}/press`).then((r) => r.json()),
    enabled: view === "press",
    staleTime: 5 * 60_000,
  });

  const isLoading = view === "filings" ? lf : lp;

  return (
    <View>
      <View className="flex-row bg-card border border-border rounded-lg mb-4 p-1">
        {(["filings", "press"] as const).map((v) => (
          <TouchableOpacity
            key={v}
            onPress={() => setView(v)}
            className={`flex-1 py-2 rounded-md items-center ${view === v ? "bg-primary" : ""}`}
          >
            <Text className={`text-sm font-medium ${view === v ? "text-white" : "text-muted-foreground"}`}>
              {v === "filings" ? "SEC Filings" : "Press Releases"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color="#3b82f6" />
      ) : view === "filings" ? (
        (filings ?? []).slice(0, 20).map((f: { type: string; dateFiled: string; finalLink: string; url: string }, i: number) => (
          <TouchableOpacity
            key={i}
            onPress={() => Linking.openURL(f.finalLink ?? f.url)}
            className="flex-row items-center justify-between py-3 border-b border-border"
          >
            <View className="flex-1">
              <Text className="text-primary font-mono font-semibold text-sm">{f.type}</Text>
              <Text className="text-muted-foreground text-xs mt-0.5">{f.dateFiled}</Text>
            </View>
            <Ionicons name="open-outline" size={16} color="#3b82f6" />
          </TouchableOpacity>
        ))
      ) : (
        (press ?? []).slice(0, 20).map((p: { title: string; publishedDate: string; url: string }, i: number) => (
          <TouchableOpacity
            key={i}
            onPress={() => Linking.openURL(p.url)}
            className="flex-col py-3 border-b border-border"
          >
            <Text className="text-foreground text-sm font-medium" numberOfLines={2}>
              {p.title}
            </Text>
            <Text className="text-muted-foreground text-xs mt-1">
              {new Date(p.publishedDate).toLocaleDateString()}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}

function CompsTab({ ticker }: { ticker: string }) {
  const { data, isLoading } = useQuery<{ comps: Array<{
    ticker: string; name: string; marketCap: number;
    ev: number; revenue: number; ebit: number;
    evRevenue: number | null; evEbit: number | null;
  }> }>({
    queryKey: ["comps", ticker],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/${ticker}/comps`).then((r) => r.json()),
    staleTime: 5 * 60_000,
  });

  const fmt = (n: number) => {
    if (Math.abs(n) >= 1e12) return `${(n / 1e12).toFixed(1)}T`;
    if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    return `${(n / 1e6).toFixed(0)}M`;
  };

  if (isLoading) return <ActivityIndicator color="#3b82f6" className="mt-8" />;

  return (
    <View>
      {(data?.comps ?? []).map((c) => (
        <View
          key={c.ticker}
          className={`bg-card border rounded-xl p-4 mb-3 ${
            c.ticker === ticker ? "border-primary" : "border-border"
          }`}
        >
          <View className="flex-row justify-between items-start mb-2">
            <View>
              <Text className={`font-mono font-bold text-base ${c.ticker === ticker ? "text-primary" : "text-foreground"}`}>
                {c.ticker}
              </Text>
              <Text className="text-muted-foreground text-xs">{c.name}</Text>
            </View>
            <Text className="text-foreground font-mono text-sm">${fmt(c.marketCap)}</Text>
          </View>
          <View className="flex-row justify-between mt-1">
            <Text className="text-muted-foreground text-xs">EV/Rev</Text>
            <Text className="text-foreground font-mono text-xs">
              {c.evRevenue != null ? `${c.evRevenue.toFixed(1)}x` : "N/A"}
            </Text>
          </View>
          <View className="flex-row justify-between mt-0.5">
            <Text className="text-muted-foreground text-xs">EV/EBIT</Text>
            <Text className="text-foreground font-mono text-xs">
              {c.evEbit != null ? `${c.evEbit.toFixed(1)}x` : "N/A"}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}
