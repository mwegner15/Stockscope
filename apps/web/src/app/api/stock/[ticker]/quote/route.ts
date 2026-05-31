import { NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const { ticker } = await params;
  try {
    const data = await fmpFetch(`/quote/${ticker.toUpperCase()}`);
    return NextResponse.json(data[0] ?? null);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
