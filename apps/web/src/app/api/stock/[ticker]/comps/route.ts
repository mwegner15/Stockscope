import { NextResponse } from "next/server";
import { fmpFetch } from "@/lib/fmp";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ ticker: string }> }
) {
  const { ticker: rawTicker } = await params;
  const ticker = rawTicker.toUpperCase();

  try {
    const [peers, profile] = await Promise.all([
      fmpFetch(`/stock_peers?symbol=${ticker}`),
      fmpFetch(`/profile/${ticker}`),
    ]);

    const peerList: string[] = peers?.[0]?.peersList ?? [];

    // Get quotes + income statements for peers + selected ticker
    const allTickers = [ticker, ...peerList.slice(0, 5)];
    const [quotes, incomes] = await Promise.all([
      Promise.all(allTickers.map((t) => fmpFetch(`/quote/${t}`))),
      Promise.all(
        allTickers.map((t) =>
          fmpFetch(`/income-statement/${t}?limit=1&period=annual`)
        )
      ),
    ]);

    const comps = allTickers.map((t, i) => {
      const q = quotes[i]?.[0];
      const inc = incomes[i]?.[0];
      const marketCap = q?.marketCap ?? 0;
      const sharesOutstanding = q?.sharesOutstanding ?? 0;
      const price = q?.price ?? 0;
      const revenue = inc?.revenue ?? 0;
      const ebit = inc?.operatingIncome ?? 0;
      const netDebt = (inc?.netDebt ?? 0);
      const ev = marketCap + netDebt;

      return {
        ticker: t,
        name: q?.name ?? t,
        price,
        marketCap,
        ev,
        revenue,
        ebit,
        evRevenue: revenue > 0 ? ev / revenue : null,
        evEbit: ebit > 0 ? ev / ebit : null,
        peRatio: q?.pe ?? null,
      };
    });

    return NextResponse.json({ comps, profile: profile?.[0] ?? null });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
