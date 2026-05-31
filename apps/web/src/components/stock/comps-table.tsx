"use client";

import Link from "next/link";
import { useStockComps } from "@/hooks/use-stock";
import { formatLargeNumber, formatMultiple, cn } from "@/lib/utils";
import type { Company } from "@/types/stock";

const COLS = [
  { key: "name", label: "Company", align: "left" },
  { key: "marketCap", label: "Mkt Cap", align: "right", fmt: (v: number) => formatLargeNumber(v) },
  { key: "ev", label: "EV", align: "right", fmt: (v: number) => formatLargeNumber(v) },
  { key: "revenue", label: "Revenue", align: "right", fmt: (v: number) => formatLargeNumber(v) },
  { key: "ebit", label: "EBIT", align: "right", fmt: (v: number) => formatLargeNumber(v) },
  { key: "evRevenue", label: "EV/Rev", align: "right", fmt: (v: number | null) => formatMultiple(v) },
  { key: "evEbit", label: "EV/EBIT", align: "right", fmt: (v: number | null) => formatMultiple(v) },
  { key: "peRatio", label: "P/E", align: "right", fmt: (v: number | null) => formatMultiple(v) },
];

export function CompsTable({ ticker }: { ticker: string }) {
  const { data, isLoading } = useStockComps(ticker);
  const comps: Company[] = data?.comps ?? [];

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h2 className="font-semibold">Comparable Companies</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Selected ticker vs. peer group — based on industry classification
        </p>
      </div>

      {isLoading ? (
        <div className="p-6 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse bg-muted rounded" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                {COLS.map((c) => (
                  <th
                    key={c.key}
                    className={cn(
                      "py-3 px-4 text-xs font-medium text-muted-foreground",
                      c.align === "right" ? "text-right" : "text-left"
                    )}
                  >
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comps.map((comp, i) => (
                <tr
                  key={comp.ticker}
                  className={cn(
                    "border-b border-border/50 last:border-0 transition-colors hover:bg-accent/20",
                    comp.ticker === ticker && "bg-primary/5"
                  )}
                >
                  <td className="py-3 px-4">
                    <Link
                      href={`/stock/${comp.ticker}/overview`}
                      className="flex flex-col"
                    >
                      <span
                        className={cn(
                          "font-mono font-semibold text-sm",
                          comp.ticker === ticker ? "text-primary" : "hover:text-primary"
                        )}
                      >
                        {comp.ticker}
                        {comp.ticker === ticker && (
                          <span className="ml-1.5 text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                            selected
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                        {comp.name}
                      </span>
                    </Link>
                  </td>
                  {COLS.slice(1).map((c) => {
                    const raw = (comp as unknown as Record<string, unknown>)[c.key];
                    return (
                      <td key={c.key} className="py-3 px-4 text-right font-mono">
                        {c.fmt ? c.fmt(raw as number) : String(raw ?? "—")}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
