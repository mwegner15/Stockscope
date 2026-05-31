"use client";

import { CompsTable } from "@/components/stock/comps-table";

export default function CompsPage({ params }: { params: { ticker: string } }) {
  return <CompsTable ticker={params.ticker.toUpperCase()} />;
}
