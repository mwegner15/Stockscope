import { StockHeader } from "@/components/stock/stock-header";
import { StockTabs } from "@/components/stock/stock-tabs";

export default function StockLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { ticker: string };
}) {
  const ticker = params.ticker.toUpperCase();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <StockHeader ticker={ticker} />
      <StockTabs ticker={ticker} />
      {children}
    </div>
  );
}
