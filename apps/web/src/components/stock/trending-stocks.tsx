"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import type { StockQuote } from "@/types/stock";

const TRENDING = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "JPM"];

export function TrendingStocks() {
  const { data } = useQuery<StockQuote[]>({
    queryKey: ["trending"],
    queryFn: () =>
      fetch(`/api/stock/batch?tickers=${TRENDING.join(",")}`).then((r) =>
        r.json()
      ),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const quotes = data ?? [];

  return (
    <div className="space-y-3">
      <h2 className="text-sm text-muted-foreground font-medium">Trending</h2>
      <div className="grid grid-cols-4 gap-2">
        {(quotes.length ? quotes : TRENDING.map((t) => ({ symbol: t } as StockQuote))).map(
          (q) => (
            <Link
              key={q.symbol}
              href={`/stock/${q.symbol}/overview`}
              className="flex flex-col gap-1 bg-card border border-border rounded-lg p-3 hover:border-primary transition-colors"
            >
              <span className="font-mono font-semibold text-sm">{q.symbol}</span>
              {q.price ? (
                <>
                  <span className="text-sm font-mono">{formatCurrency(q.price)}</span>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      (q.changesPercentage ?? 0) >= 0 ? "text-green-500" : "text-red-500"
                    )}
                  >
                    {formatPercent(q.changesPercentage ?? 0)}
                  </span>
                </>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </Link>
          )
        )}
      </div>
    </div>
  );
}
