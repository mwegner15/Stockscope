const BASE_URL = "https://financialmodelingprep.com/api/v3";

export async function fmpFetch(path: string) {
  const apiKey = process.env.FMP_API_KEY;
  if (!apiKey) throw new Error("FMP_API_KEY is not set");

  const sep = path.includes("?") ? "&" : "?";
  const url = `${BASE_URL}${path}${sep}apikey=${apiKey}`;

  const res = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`FMP API error ${res.status}: ${path}`);
  }

  return res.json();
}
