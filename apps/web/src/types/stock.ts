export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  changesPercentage: number;
  change: number;
  dayLow: number;
  dayHigh: number;
  yearHigh: number;
  yearLow: number;
  marketCap: number;
  sharesOutstanding: number;
  volume: number;
  avgVolume: number;
  open: number;
  previousClose: number;
  eps: number;
  pe: number;
  exchange: string;
}

export interface IncomeStatement {
  date: string;
  symbol: string;
  period: string;
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  grossProfitRatio: number;
  operatingIncome: number;
  operatingIncomeRatio: number;
  netIncome: number;
  eps: number;
  ebitda: number;
  netDebt?: number;
}

export interface StockProfile {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  description: string;
  ceo: string;
  website: string;
  image: string;
  mktCap: number;
  sharesOutstanding: number;
}

export interface ChartDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Company {
  ticker: string;
  name: string;
  price: number;
  marketCap: number;
  ev: number;
  revenue: number;
  ebit: number;
  evRevenue: number | null;
  evEbit: number | null;
  peRatio: number | null;
}

export interface Filing {
  type: string;
  dateFiled: string;
  description?: string;
  url: string;
}

export interface WatchlistItem {
  ticker: string;
  quote?: StockQuote;
}
