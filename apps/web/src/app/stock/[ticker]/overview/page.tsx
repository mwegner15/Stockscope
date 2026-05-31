"use client";

import { PriceChart } from "@/components/stock/price-chart";
import { FinancialsTable } from "@/components/stock/financials-table";
import { ValuationCard } from "@/components/stock/valuation-card";

export default async function OverviewPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker: rawTicker } = await params;
  const ticker = rawTicker.toUpperCase();

  return (
    <div className="space-y-6">
      <PriceChart ticker={ticker} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FinancialsTable ticker={ticker} />
        </div>
        <div>
          <ValuationCard ticker={ticker} />
        </div>
      </div>
    </div>
  );
}
