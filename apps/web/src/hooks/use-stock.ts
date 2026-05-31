"use client";

import { useQuery } from "@tanstack/react-query";
import type { StockQuote, ChartDataPoint, IncomeStatement, StockProfile } from "@/types/stock";

export function useStockQuote(ticker: string) {
  return useQuery<StockQuote>({
    queryKey: ["quote", ticker],
    queryFn: () => fetch(`/api/stock/${ticker}/quote`).then((r) => r.json()),
    refetchInterval: 15_000,
    enabled: !!ticker,
  });
}

export function useStockChart(ticker: string, range: string) {
  return useQuery<ChartDataPoint[]>({
    queryKey: ["chart", ticker, range],
    queryFn: () =>
      fetch(`/api/stock/${ticker}/chart?range=${range}`).then((r) => r.json()),
    staleTime: 60_000,
    enabled: !!ticker,
  });
}

export function useStockFinancials(ticker: string) {
  return useQuery<{ income: IncomeStatement[]; profile: StockProfile }>({
    queryKey: ["financials", ticker],
    queryFn: () =>
      fetch(`/api/stock/${ticker}/financials`).then((r) => r.json()),
    staleTime: 5 * 60_000,
    enabled: !!ticker,
  });
}

export function useStockComps(ticker: string) {
  return useQuery({
    queryKey: ["comps", ticker],
    queryFn: () => fetch(`/api/stock/${ticker}/comps`).then((r) => r.json()),
    staleTime: 5 * 60_000,
    enabled: !!ticker,
  });
}
