import { NextRequest, NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  if (!q) return NextResponse.json([]);

  try {
    const data = await fmpFetch(`/search?query=${encodeURIComponent(q)}&limit=10&exchange=NASDAQ,NYSE`);
    return NextResponse.json(data ?? []);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
