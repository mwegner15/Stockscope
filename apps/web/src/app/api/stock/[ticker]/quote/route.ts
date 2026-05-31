import { NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(
  _req: Request,
  { params }: { params: { ticker: string } }
) {
  try {
    const data = await fmpFetch(`/quote/${params.ticker.toUpperCase()}`);
    return NextResponse.json(data[0] ?? null);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
