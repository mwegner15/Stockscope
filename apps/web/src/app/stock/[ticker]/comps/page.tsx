"use client";

import { CompsTable } from "@/components/stock/comps-table";

export default async function CompsPage({ params }: { params: Promise<{ ticker: string }> }) {
  const { ticker } = await params;
  return <CompsTable ticker={ticker.toUpperCase()} />;
}
