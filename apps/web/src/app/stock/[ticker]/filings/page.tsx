"use client";

import { FilingsPanel } from "@/components/stock/filings-panel";

export default function FilingsPage({
  params,
}: {
  params: { ticker: string };
}) {
  return <FilingsPanel ticker={params.ticker.toUpperCase()} />;
}
