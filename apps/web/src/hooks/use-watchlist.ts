"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface WatchlistEntry {
  ticker: string;
}

export function useWatchlist() {
  return useQuery<WatchlistEntry[]>({
    queryKey: ["watchlist"],
    queryFn: () => fetch("/api/watchlist").then((r) => r.json()),
    staleTime: 30_000,
  });
}

export function useIsWatched(ticker: string) {
  const { data } = useWatchlist();
  return data?.some((w) => w.ticker === ticker) ?? false;
}

export function useToggleWatchlist(ticker: string) {
  const qc = useQueryClient();
  const isWatched = useIsWatched(ticker);

  return useMutation({
    mutationFn: async () => {
      const method = isWatched ? "DELETE" : "POST";
      await fetch("/api/watchlist", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker }),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}
