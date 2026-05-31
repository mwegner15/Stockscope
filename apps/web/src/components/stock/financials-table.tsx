"use client";

import { useStockFinancials } from "@/hooks/use-stock";
import { formatLargeNumber, formatPercent, calcGrowth, cn } from "@/lib/utils";
import type { IncomeStatement } from "@/types/stock";

export function FinancialsTable({ ticker }: { ticker: string }) {
  const { data, isLoading } = useStockFinancials(ticker);
  const income: IncomeStatement[] = data?.income ?? [];

  if (isLoading) {
    return <div className="h-48 animate-pulse bg-muted rounded-xl" />;
  }

  const years = income.slice(0, 5);

  type MetricRow = {
    label: string;
    values: (number | null)[];
    isPercent?: boolean;
    formatter?: (v: number) => string;
  };

  const rows: MetricRow[] = [
    {
      label: "Revenue",
      values: years.map((y) => y.revenue),
      formatter: formatLargeNumber,
    },
    {
      label: "  YoY Growth",
      values: years.map((y, i) =>
        i < years.length - 1 ? calcGrowth(y.revenue, years[i + 1].revenue) : null
      ),
      isPercent: true,
    },
    {
      label: "Gross Profit",
      values: years.map((y) => y.grossProfit),
      formatter: formatLargeNumber,
    },
    {
      label: "  GP Margin",
      values: years.map((y) => y.grossProfitRatio * 100),
      isPercent: true,
    },
    {
      label: "  YoY Growth",
      values: years.map((y, i) =>
        i < years.length - 1 ? calcGrowth(y.grossProfit, years[i + 1].grossProfit) : null
      ),
      isPercent: true,
    },
    {
      label: "EBIT (Op. Income)",
      values: years.map((y) => y.operatingIncome),
      formatter: formatLargeNumber,
    },
    {
      label: "  EBIT Margin",
      values: years.map((y) => y.operatingIncomeRatio * 100),
      isPercent: true,
    },
    {
      label: "  YoY Growth",
      values: years.map((y, i) =>
        i < years.length - 1
          ? calcGrowth(y.operatingIncome, years[i + 1].operatingIncome)
          : null
      ),
      isPercent: true,
    },
  ];

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="font-semibold">Income Statement (Annual)</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-3 text-muted-foreground font-medium w-48">
                Metric
              </th>
              {years.map((y) => (
                <th
                  key={y.date}
                  className="text-right px-4 py-3 text-muted-foreground font-medium"
                >
                  {y.date.slice(0, 4)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={ri}
                className={cn(
                  "border-b border-border/50 last:border-0",
                  row.label.startsWith("  ") && "bg-muted/20"
                )}
              >
                <td className="px-6 py-2.5 text-muted-foreground">{row.label.trim()}</td>
                {row.values.map((val, vi) => {
                  if (val === null || val === undefined) {
                    return (
                      <td key={vi} className="text-right px-4 py-2.5 text-muted-foreground">
                        —
                      </td>
                    );
                  }
                  const isGrowthRow = row.label.trim() === "YoY Growth";
                  const colorClass =
                    row.isPercent && isGrowthRow
                      ? val >= 0
                        ? "text-green-500"
                        : "text-red-500"
                      : "";

                  const display = row.isPercent
                    ? `${val >= 0 ? "+" : ""}${val.toFixed(1)}%`
                    : row.formatter?.(val) ?? String(val);

                  return (
                    <td
                      key={vi}
                      className={cn("text-right px-4 py-2.5 font-mono", colorClass)}
                    >
                      {display}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
