import { cache, type CacheResult } from "@/lib/cache";
import { fetchQuotes } from "@/lib/sources/yahoo";
import { fetchB3Futures } from "@/lib/sources/b3";
import { annualizeDailyRate, fetchFocus, fetchSgs, fetchSidra } from "@/lib/sources/bcb";
import { fetchNews } from "@/lib/sources/news";
import { listWatchlist } from "@/models/watchlist";
import type { FocusExpectation, FutureContract, MacroIndicator, NewsItem, Quote, Sourced } from "@/lib/types";

/** Intervalos de atualização (ms) — servidor revalida, cliente consulta com a mesma cadência. */
export const REFRESH = {
  market: 15_000,
  curves: 20_000,
  news: 90_000,
  macro: 30 * 60_000,
} as const;

export const INDICES_BR = [
  { symbol: "^BVSP", name: "Ibovespa" },
  { symbol: "BOVA11.SA", name: "BOVA11 (ETF Ibov)" },
  { symbol: "SMAL11.SA", name: "SMAL11 (Small caps)" },
  { symbol: "EWZ", name: "EWZ (Brasil em NY)" },
];

export const INDICES_GLOBAL = [
  { symbol: "^GSPC", name: "S&P 500" },
  { symbol: "^IXIC", name: "Nasdaq" },
  { symbol: "^DJI", name: "Dow Jones" },
  { symbol: "^VIX", name: "VIX" },
  { symbol: "^STOXX50E", name: "Euro Stoxx 50" },
  { symbol: "^GDAXI", name: "DAX" },
  { symbol: "^FCHI", name: "CAC 40" },
  { symbol: "^FTSE", name: "FTSE 100" },
  { symbol: "^N225", name: "Nikkei 225" },
  { symbol: "^HSI", name: "Hang Seng" },
  { symbol: "000300.SS", name: "CSI 300 (China)" },
];

export const FX = [
  { symbol: "USDBRL=X", name: "USD/BRL" },
  { symbol: "EURBRL=X", name: "EUR/BRL" },
  { symbol: "DX-Y.NYB", name: "DXY" },
  { symbol: "USDMXN=X", name: "USD/MXN" },
  { symbol: "USDCNY=X", name: "USD/CNY" },
];

export const COMMODITIES = [
  { symbol: "BZ=F", name: "Petróleo Brent" },
  { symbol: "CL=F", name: "Petróleo WTI" },
  { symbol: "GC=F", name: "Ouro" },
  { symbol: "SI=F", name: "Prata" },
  { symbol: "HG=F", name: "Cobre" },
  { symbol: "NG=F", name: "Gás natural" },
  { symbol: "ZS=F", name: "Soja (CBOT)" },
  { symbol: "ZC=F", name: "Milho (CBOT)" },
  { symbol: "KC=F", name: "Café (ICE)" },
  { symbol: "SB=F", name: "Açúcar (ICE)" },
  { symbol: "LE=F", name: "Boi gordo (CME)" },
  { symbol: "BTC-USD", name: "Bitcoin" },
  { symbol: "ETH-USD", name: "Ethereum" },
  { symbol: "^FVX", name: "UST 5 anos (%)" },
  { symbol: "^TNX", name: "UST 10 anos (%)" },
];

export type MarketData = {
  ibov: Quote | null;
  indicesBr: Quote[];
  indicesGlobal: Quote[];
  fx: Quote[];
  commodities: Quote[];
  watchlist: Quote[];
};

export type CurvesData = { di1: FutureContract[]; dol: FutureContract[] };

export type MacroData = { indicators: MacroIndicator[]; focus: FocusExpectation[] };

function wrap<T>(r: CacheResult<T>): Sourced<T> {
  return {
    data: r.data,
    updatedAt: new Date(r.updatedAt).toISOString(),
    stale: r.stale,
    error: r.error,
  };
}

async function safe<T>(fn: () => Promise<CacheResult<T>>, empty: T): Promise<Sourced<T>> {
  try {
    return wrap(await fn());
  } catch (e) {
    return { data: empty, updatedAt: null, stale: true, error: e instanceof Error ? e.message : String(e) };
  }
}

const bySymbol = (qs: Quote[], list: { symbol: string }[]) =>
  list.flatMap((l) => qs.filter((q) => q.symbol === l.symbol));

async function loadMarket(): Promise<MarketData> {
  let watch: { symbol: string; name: string }[] = [];
  try {
    watch = (await listWatchlist()).map((w) => ({ symbol: w.symbol, name: w.label }));
  } catch {
    watch = [];
  }
  const all = [...INDICES_BR, ...INDICES_GLOBAL, ...FX, ...COMMODITIES, ...watch];
  const unique = [...new Map(all.map((s) => [s.symbol, s])).values()];
  const quotes = await fetchQuotes(unique);
  const named = (list: { symbol: string; name: string }[]) =>
    bySymbol(quotes, list).map((q) => ({ ...q, name: list.find((l) => l.symbol === q.symbol)!.name }));
  return {
    ibov: named(INDICES_BR).find((q) => q.symbol === "^BVSP") ?? null,
    indicesBr: named(INDICES_BR),
    indicesGlobal: named(INDICES_GLOBAL),
    fx: named(FX),
    commodities: named(COMMODITIES),
    watchlist: named(watch),
  };
}

const EMPTY_MARKET: MarketData = {
  ibov: null,
  indicesBr: [],
  indicesGlobal: [],
  fx: [],
  commodities: [],
  watchlist: [],
};

export function getMarket() {
  return safe(() => cache.get("market", REFRESH.market - 2000, loadMarket), EMPTY_MARKET);
}

/** Invalida o cache de mercado (após mudar a watchlist). */
export async function refreshMarket() {
  cache.invalidate("market");
}

async function loadCurves(): Promise<CurvesData> {
  const [di1, dol] = await Promise.allSettled([fetchB3Futures("DI1"), fetchB3Futures("DOL")]);
  if (di1.status === "rejected" && dol.status === "rejected") throw di1.reason;
  return {
    di1: di1.status === "fulfilled" ? di1.value : [],
    dol: dol.status === "fulfilled" ? dol.value : [],
  };
}

export function getCurves() {
  return safe(() => cache.get("curves", REFRESH.curves - 2000, loadCurves), { di1: [], dol: [] });
}

type MacroSpec = {
  key: string;
  label: string;
  unit: string;
  source: string;
  load: () => Promise<{ value: number | null; prev: number | null; date: string | null }>;
};

const sgsLast =
  (code: number, transform: (v: number) => number = (v) => v) =>
  async () => {
    const obs = await fetchSgs(code, 2);
    const last = obs[obs.length - 1];
    const prev = obs[obs.length - 2];
    return {
      value: last ? transform(last.value) : null,
      prev: prev ? transform(prev.value) : null,
      date: last?.date ?? null,
    };
  };

const sidraLast = (variable: number) => async () => {
  const obs = await fetchSidra(`t/5932/n1/all/v/${variable}/p/last%202/c11255/90707`);
  return {
    value: obs.at(-1)?.value ?? null,
    prev: obs.at(-2)?.value ?? null,
    date: obs.at(-1)?.date ?? null,
  };
};

export const MACRO_SPECS: MacroSpec[] = [
  { key: "selic", label: "Selic meta", unit: "% a.a.", source: "BCB", load: sgsLast(432) },
  { key: "cdi", label: "CDI", unit: "% a.a.", source: "BCB", load: sgsLast(12, annualizeDailyRate) },
  { key: "ipca12m", label: "IPCA 12m", unit: "%", source: "IBGE/BCB", load: sgsLast(13522) },
  { key: "ipcam", label: "IPCA mês", unit: "%", source: "IBGE/BCB", load: sgsLast(433) },
  { key: "igpm", label: "IGP-M mês", unit: "%", source: "FGV/BCB", load: sgsLast(189) },
  { key: "pibyoy", label: "PIB (a/a)", unit: "%", source: "IBGE", load: sidraLast(6561) },
  { key: "pibqoq", label: "PIB (t/t dessaz.)", unit: "%", source: "IBGE", load: sidraLast(6564) },
  { key: "ibcbr", label: "IBC-Br dessaz.", unit: "pts", source: "BCB", load: sgsLast(24364) },
  { key: "desemprego", label: "Desemprego (PNAD)", unit: "%", source: "IBGE/BCB", load: sgsLast(24369) },
  { key: "divida", label: "Dívida bruta / PIB", unit: "%", source: "BCB", load: sgsLast(13762) },
  { key: "ptax", label: "PTAX venda", unit: "R$", source: "BCB", load: sgsLast(1) },
];

async function loadMacro(): Promise<MacroData> {
  const year = new Date().getFullYear();
  const [indicators, focus] = await Promise.all([
    Promise.all(
      MACRO_SPECS.map(async (s) => {
        try {
          return { key: s.key, label: s.label, unit: s.unit, source: s.source, ...(await s.load()) };
        } catch {
          return {
            key: s.key,
            label: s.label,
            unit: s.unit,
            source: s.source,
            value: null,
            prev: null,
            date: null,
          };
        }
      }),
    ),
    fetchFocus([String(year), String(year + 1)]).catch(() => [] as FocusExpectation[]),
  ]);
  if (indicators.every((i) => i.value === null) && focus.length === 0) {
    throw new Error("Fontes macro indisponíveis");
  }
  return { indicators, focus };
}

export function getMacro() {
  return safe(() => cache.get("macro", REFRESH.macro, loadMacro), { indicators: [], focus: [] });
}

export function getNews() {
  return safe(() => cache.get("news", REFRESH.news - 5000, () => fetchNews(40)), [] as NewsItem[]);
}
