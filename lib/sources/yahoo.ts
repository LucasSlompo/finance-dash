import { getJson } from "@/lib/http";
import type { Quote } from "@/lib/types";

type YahooChart = {
  chart: {
    result:
      | {
          meta: Record<string, unknown>;
          timestamp?: number[];
          indicators: { quote: { close?: (number | null)[] }[] };
        }[]
      | null;
    error: { code?: string; description?: string } | null;
  };
};

export function parseYahooChart(json: unknown, name?: string): Quote {
  const c = (json as YahooChart).chart;
  const r = c?.result?.[0];
  if (!r) throw new Error(`Yahoo: ${c?.error?.code ?? "sem resultado"}`);
  const m = r.meta;
  const price = Number(m.regularMarketPrice);
  const prevClose = Number(m.chartPreviousClose ?? m.previousClose);
  const change = price - prevClose;
  const closes = r.indicators.quote[0]?.close ?? [];
  const ts = r.timestamp ?? [];
  const spark: number[] = [];
  const sparkTimes: number[] = [];
  closes.forEach((v, i) => {
    if (typeof v === "number" && Number.isFinite(v)) {
      spark.push(v);
      sparkTimes.push((ts[i] ?? 0) * 1000);
    }
  });
  const t = Number(m.regularMarketTime);
  return {
    symbol: String(m.symbol),
    name:
      name ??
      String(m.shortName ?? m.longName ?? m.symbol)
        .replace(/\s+/g, " ")
        .trim(),
    price,
    prevClose,
    change,
    changePct: prevClose ? (change / prevClose) * 100 : 0,
    currency: String(m.currency ?? ""),
    time: Number.isFinite(t) && t > 0 ? new Date(t * 1000).toISOString() : null,
    spark,
    sparkTimes,
  };
}

export async function fetchQuote(symbol: string, name?: string): Promise<Quote> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=5m`;
  return parseYahooChart(await getJson(url, { retries: 1 }), name);
}

/** Busca várias cotações em paralelo; símbolos que falharem são omitidos. */
export async function fetchQuotes(list: { symbol: string; name?: string }[]): Promise<Quote[]> {
  const settled = await Promise.allSettled(list.map((s) => fetchQuote(s.symbol, s.name)));
  const out = settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  if (list.length > 0 && out.length === 0) throw new Error("Yahoo: nenhuma cotação disponível");
  return out;
}
