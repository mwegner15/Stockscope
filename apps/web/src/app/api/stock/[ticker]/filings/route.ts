import { NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const { ticker: rawTicker } = await params;
  const ticker = rawTicker.toUpperCase();
  try {
    const data = await fmpFetch(`/sec_filings/${ticker}?limit=40`);
    return NextResponse.json(data ?? []);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
