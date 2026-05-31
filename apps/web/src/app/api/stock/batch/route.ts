import { NextRequest, NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(req: NextRequest) {
  const tickers = req.nextUrl.searchParams.get("tickers") ?? "";
  if (!tickers) return NextResponse.json([]);

  try {
    const data = await fmpFetch(`/quote/${tickers}`);
    return NextResponse.json(Array.isArray(data) ? data : []);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
