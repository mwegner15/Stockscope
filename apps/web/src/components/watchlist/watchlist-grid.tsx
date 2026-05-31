"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useWatchlist } from "@/hooks/use-watchlist";
import { formatCurrency, formatPercent, formatLargeNumber, cn } from "@/lib/utils";
import type { StockQuote } from "@/types/stock";
import { Star, TrendingUp, TrendingDown } from "lucide-react";

export function WatchlistGrid() {
  const { data: watchlist, isLoading: loadingList } = useWatchlist();
  const tickers = watchlist?.map((w) => w.ticker) ?? [];

  const { data: quotes } = useQuery<StockQuote[]>({
    queryKey: ["watchlist-quotes", tickers.join(",")],
    queryFn: () =>
      fetch(`/api/stock/batch?tickers=${tickers.join(",")}`).then((r) => r.json()),
    enabled: tickers.length > 0,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });

  const quoteMap = new Map((quotes ?? []).map((q) => [q.symbol, q]));

  if (loadingList) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse bg-muted rounded-xl" />
        ))}
      </div>
    );
  }

  if (!tickers.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
        <Star className="w-12 h-12 text-muted-foreground/40" />
        <p className="text-muted-foreground">Your watchlist is empty.</p>
        <p className="text-sm text-muted-foreground">
          Search for a stock and click Watch to add it here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {tickers.map((ticker) => {
        const q = quoteMap.get(ticker);
        const positive = (q?.changesPercentage ?? 0) >= 0;

        return (
          <Link
            key={ticker}
            href={`/stock/${ticker}/overview`}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary transition-colors group"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="font-mono font-bold text-lg group-hover:text-primary transition-colors">
                  {ticker}
                </span>
                <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                  {q?.name ?? "—"}
                </p>
              </div>
              {positive ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-2xl font-mono font-bold">
                {q ? formatCurrency(q.price) : "—"}
              </p>
              <p className={cn("text-sm font-medium", positive ? "text-green-500" : "text-red-500")}>
                {q
                  ? `${positive ? "+" : ""}${formatCurrency(q.change)} (${formatPercent(q.changesPercentage)})`
                  : "—"}
              </p>
              <p className="text-xs text-muted-foreground">
                {q ? `Mkt Cap: ${formatLargeNumber(q.marketCap)}` : ""}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
