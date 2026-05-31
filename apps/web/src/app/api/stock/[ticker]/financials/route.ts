import { NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const { ticker: rawTicker } = await params;
  const ticker = rawTicker.toUpperCase();

  try {
    const [income, profile] = await Promise.all([
      fmpFetch(`/income-statement/${ticker}?limit=5&period=annual`),
      fmpFetch(`/profile/${ticker}`),
    ]);

    return NextResponse.json({ income: income ?? [], profile: profile?.[0] ?? null });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
