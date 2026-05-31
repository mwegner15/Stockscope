import { StockSearch } from "@/components/stock/stock-search";
import { TrendingStocks } from "@/components/stock/trending-stocks";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">StockScope</h1>
          <p className="text-muted-foreground text-lg">
            Institutional-grade research for every investor
          </p>
        </div>
        <StockSearch />
        <TrendingStocks />
      </div>
    </div>
  );
}
