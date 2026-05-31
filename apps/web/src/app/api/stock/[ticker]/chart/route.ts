import { NextRequest, NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const range = req.nextUrl.searchParams.get("range") ?? "1Y";
  const { ticker: rawTicker } = await params;
  const ticker = rawTicker.toUpperCase();

  const rangeMap: Record<string, { path: string; from?: string }> = {
    "1D": { path: `/historical-chart/5min/${ticker}` },
    "1W": { path: `/historical-chart/30min/${ticker}` },
    "1M": { path: `/historical-price-full/${ticker}`, from: daysAgo(30) },
    "3M": { path: `/historical-price-full/${ticker}`, from: daysAgo(90) },
    "1Y": { path: `/historical-price-full/${ticker}`, from: daysAgo(365) },
    "5Y": { path: `/historical-price-full/${ticker}`, from: daysAgo(1825) },
  };

  const cfg = rangeMap[range] ?? rangeMap["1Y"];
  const qs = cfg.from ? `?from=${cfg.from}` : "";

  try {
    const data = await fmpFetch(`${cfg.path}${qs}`);
    const historical = data?.historical ?? data;
    return NextResponse.json(historical ?? []);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}
