"use client";

import { useStockQuote } from "@/hooks/use-stock";
import { useStockFinancials } from "@/hooks/use-stock";
import { formatLargeNumber, formatMultiple } from "@/lib/utils";

export function ValuationCard({ ticker }: { ticker: string }) {
  const { data: quote } = useStockQuote(ticker);
  const { data: fin } = useStockFinancials(ticker);

  const latestIncome = fin?.income?.[0];
  const marketCap = quote?.marketCap ?? 0;
  const netDebt = latestIncome?.netDebt ?? 0;
  const ev = marketCap + netDebt;
  const revenue = latestIncome?.revenue ?? 0;
  const ebit = latestIncome?.operatingIncome ?? 0;

  const evRevenue = revenue > 0 ? ev / revenue : null;
  const evEbit = ebit > 0 ? ev / ebit : null;

  const rows = [
    { label: "Market Cap", value: formatLargeNumber(marketCap) },
    { label: "Net Debt", value: netDebt ? formatLargeNumber(netDebt) : "—" },
    { label: "Enterprise Value", value: formatLargeNumber(ev), bold: true },
    { label: "", value: "", divider: true },
    { label: "EV / Revenue", value: formatMultiple(evRevenue) },
    { label: "EV / EBIT", value: formatMultiple(evEbit) },
    { label: "P/E Ratio", value: quote?.pe ? `${quote.pe.toFixed(1)}x` : "N/A" },
  ];

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="font-semibold">Valuation</h2>
      </div>
      <div className="p-6 space-y-2">
        {rows.map((row, i) =>
          row.divider ? (
            <div key={i} className="border-t border-border my-3" />
          ) : (
            <div key={i} className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">{row.label}</span>
              <span
                className={`text-sm font-mono ${row.bold ? "font-bold text-foreground" : "text-foreground"}`}
              >
                {row.value}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}
