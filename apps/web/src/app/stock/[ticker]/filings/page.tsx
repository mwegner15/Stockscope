"use client";

import { FilingsPanel } from "@/components/stock/filings-panel";

export default async function FilingsPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  return <FilingsPanel ticker={ticker.toUpperCase()} />;
}
