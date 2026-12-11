import { getJson } from "@/lib/http";
import type { FocusExpectation, Observation } from "@/lib/types";

export function parseSgs(json: unknown): Observation[] {
  if (!Array.isArray(json)) throw new Error("BCB/SGS: resposta inválida");
  return json
    .map((r: { data: string; valor: string }) => {
      const [dd, mm, yyyy] = r.data.split("/");
      return { date: `${yyyy}-${mm}-${dd}`, value: Number(r.valor) };
    })
    .filter((o) => Number.isFinite(o.value))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function fetchSgs(code: number, last = 2): Promise<Observation[]> {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados/ultimos/${last}?formato=json`;
  return parseSgs(await getJson(url, { retries: 3 }));
}

/** Converte taxa diária (% a.d.) em taxa anual base 252 (% a.a.). */
export function annualizeDailyRate(dailyPct: number): number {
  return (Math.pow(1 + dailyPct / 100, 252) - 1) * 100;
}

type FocusRow = { Indicador: string; Data: string; DataReferencia: string; Mediana: number };

/** Mediana mais recente por (indicador, ano) + mediana de ~1 semana antes para tendência. */
export function parseFocus(json: unknown): FocusExpectation[] {
  const rows = (json as { value?: FocusRow[] })?.value;
  if (!Array.isArray(rows)) throw new Error("Focus: resposta inválida");
  const groups = new Map<string, FocusRow[]>();
  for (const r of rows) {
    const k = `${r.Indicador}|${r.DataReferencia}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()].map((g) => {
    g.sort((a, b) => b.Data.localeCompare(a.Data));
    const latest = g[0];
    const weekAgo = new Date(new Date(latest.Data).getTime() - 6 * 864e5).toISOString().slice(0, 10);
    const prev = g.find((r) => r.Data <= weekAgo) ?? g[g.length - 1];
    return {
      indicator: latest.Indicador,
      year: latest.DataReferencia,
      median: latest.Mediana,
      prevMedian: prev && prev !== latest ? prev.Mediana : null,
      date: latest.Data,
    };
  });
}

export const FOCUS_INDICATORS = ["IPCA", "PIB Total", "Câmbio", "Selic", "Taxa de desocupação"];

export async function fetchFocus(years: string[]): Promise<FocusExpectation[]> {
  const ind = FOCUS_INDICATORS.map((i) => `Indicador eq '${i}'`).join(" or ");
  const yr = years.map((y) => `DataReferencia eq '${y}'`).join(" or ");
  const since = new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10);
  const filter = `(${ind}) and (${yr}) and baseCalculo eq 0 and Data ge '${since}'`;
  const qs = new URLSearchParams({
    $top: "500",
    $orderby: "Data desc",
    $filter: filter,
    $format: "json",
    $select: "Indicador,Data,DataReferencia,Mediana",
  });
  const url = `https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais?${qs.toString().replace(/\+/g, "%20")}`;
  return parseFocus(await getJson(url, { retries: 2, timeoutMs: 20000 }));
}

type SidraRow = { V: string; D3C: string };

/** Tabelas trimestrais do SIDRA/IBGE (período AAAATT). Primeira linha é cabeçalho. */
export function parseSidra(json: unknown): Observation[] {
  if (!Array.isArray(json)) throw new Error("SIDRA: resposta inválida");
  return (json.slice(1) as SidraRow[])
    .map((r) => ({ date: `${r.D3C.slice(0, 4)}-Q${Number(r.D3C.slice(4))}`, value: Number(r.V) }))
    .filter((o) => Number.isFinite(o.value));
}

export async function fetchSidra(path: string): Promise<Observation[]> {
  return parseSidra(await getJson(`https://apisidra.ibge.gov.br/values/${path}`, { retries: 2 }));
}
