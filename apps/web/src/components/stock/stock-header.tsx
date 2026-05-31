"use client";

import { Star } from "lucide-react";
import { useStockQuote } from "@/hooks/use-stock";
import { useIsWatched, useToggleWatchlist } from "@/hooks/use-watchlist";
import { formatCurrency, formatPercent, formatLargeNumber, cn } from "@/lib/utils";

export function StockHeader({ ticker }: { ticker: string }) {
  const { data: quote, isLoading } = useStockQuote(ticker);
  const isWatched = useIsWatched(ticker);
  const toggle = useToggleWatchlist(ticker);

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-2">
        <div className="h-8 w-48 bg-muted rounded" />
        <div className="h-12 w-64 bg-muted rounded" />
      </div>
    );
  }

  const changePositive = (quote?.changesPercentage ?? 0) >= 0;

  return (
    <div className="flex items-start justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-2xl font-mono font-bold">{ticker}</span>
          {quote?.exchange && (
            <span className="text-xs text-muted-foreground border border-border px-1.5 py-0.5 rounded">
              {quote.exchange}
            </span>
          )}
        </div>
        <p className="text-muted-foreground text-sm">{quote?.name}</p>
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-bold font-mono">
            {quote ? formatCurrency(quote.price) : "—"}
          </span>
          <span
            className={cn(
              "text-lg font-semibold",
              changePositive ? "text-green-500" : "text-red-500"
            )}
          >
            {quote
              ? `${changePositive ? "+" : ""}${formatCurrency(quote.change)} (${formatPercent(quote.changesPercentage)})`
              : "—"}
          </span>
        </div>
        {quote && (
          <p className="text-xs text-muted-foreground">
            Mkt Cap: {formatLargeNumber(quote.marketCap)} · Vol:{" "}
            {(quote.volume / 1e6).toFixed(1)}M
          </p>
        )}
      </div>

      <button
        onClick={() => toggle.mutate()}
        className={cn(
          "flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-all",
          isWatched
            ? "bg-primary/10 border-primary text-primary"
            : "border-border text-muted-foreground hover:border-primary hover:text-primary"
        )}
      >
        <Star className={cn("w-4 h-4", isWatched && "fill-primary")} />
        {isWatched ? "Watching" : "Watch"}
      </button>
    </div>
  );
}
