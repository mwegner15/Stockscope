import { StockHeader } from "@/components/stock/stock-header";
import { StockTabs } from "@/components/stock/stock-tabs";

export default async function StockLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ ticker: string }>;
}) {
  const { ticker: rawTicker } = await params;
  const ticker = rawTicker.toUpperCase();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <StockHeader ticker={ticker} />
      <StockTabs ticker={ticker} />
      {children}
    </div>
  );
}
