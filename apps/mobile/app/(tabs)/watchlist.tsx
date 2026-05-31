import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { API_BASE } from "@/lib/config";
import type { StockQuote } from "@/types/stock";

const MOCK_WATCHLIST = ["AAPL", "MSFT", "NVDA"];

export default function WatchlistScreen() {
  const tickers = MOCK_WATCHLIST;

  const { data: quotes } = useQuery<StockQuote[]>({
    queryKey: ["watchlist-quotes", tickers.join(",")],
    queryFn: () =>
      fetch(`${API_BASE}/api/stock/batch?tickers=${tickers.join(",")}`).then(
        (r) => r.json()
      ),
    enabled: tickers.length > 0,
    refetchInterval: 30_000,
  });

  const quoteMap = new Map((quotes ?? []).map((q) => [q.symbol, q]));

  if (!tickers.length) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Ionicons name="star-outline" size={48} color="#4b5563" />
        <Text className="text-muted-foreground text-base mt-4">
          Your watchlist is empty
        </Text>
        <Text className="text-muted-foreground text-sm mt-1 text-center px-8">
          Search for a stock and add it to your watchlist
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background px-4 pt-4">
      <FlatList
        data={tickers}
        keyExtractor={(t) => t}
        ItemSeparatorComponent={() => <View className="h-3" />}
        renderItem={({ item: ticker }) => {
          const q = quoteMap.get(ticker);
          const positive = (q?.changesPercentage ?? 0) >= 0;

          return (
            <TouchableOpacity
              onPress={() => router.push(`/stock/${ticker}`)}
              className="bg-card border border-border rounded-xl p-4"
            >
              <View className="flex-row items-start justify-between mb-2">
                <View>
                  <Text className="font-mono font-bold text-lg text-foreground">
                    {ticker}
                  </Text>
                  <Text className="text-muted-foreground text-xs" numberOfLines={1}>
                    {q?.name ?? "—"}
                  </Text>
                </View>
                <Ionicons
                  name={positive ? "trending-up" : "trending-down"}
                  size={22}
                  color={positive ? "#22c55e" : "#ef4444"}
                />
              </View>

              <Text className="font-mono text-2xl font-bold text-foreground">
                {q ? `$${q.price.toFixed(2)}` : "—"}
              </Text>
              <Text
                className={`text-sm font-medium mt-0.5 ${
                  positive ? "text-green-500" : "text-red-500"
                }`}
              >
                {q
                  ? `${positive ? "+" : ""}$${q.change.toFixed(2)} (${
                      positive ? "+" : ""
                    }${q.changesPercentage.toFixed(2)}%)`
                  : "—"}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}
