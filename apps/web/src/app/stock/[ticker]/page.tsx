import { redirect } from "next/navigation";

export default function StockPage({ params }: { params: { ticker: string } }) {
  redirect(`/stock/${params.ticker}/overview`);
}
