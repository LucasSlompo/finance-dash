import { getJson } from "@/lib/http";
import type { FutureContract } from "@/lib/types";

type B3Scty = {
  symb: string;
  mkt: { cd: string };
  asset: { AsstSummry?: { mtrtyCode?: string; opnCtrcts?: number; tradQty?: number } };
  SctyQtn?: { curPrc?: number; prvsDayAdjstmntPric?: number };
};

export function parseB3Futures(json: unknown, today: Date = new Date()): FutureContract[] {
  const d = json as { BizSts?: { cd?: string }; Scty?: B3Scty[] };
  if (d?.BizSts?.cd !== "OK" || !Array.isArray(d.Scty)) throw new Error("B3: resposta inválida");
  const todayIso = today.toISOString().slice(0, 10);
  return d.Scty.filter((s) => s.mkt?.cd === "FUT")
    .map((s) => {
      const last = typeof s.SctyQtn?.curPrc === "number" ? s.SctyQtn.curPrc : null;
      const prevSettle = Number(s.SctyQtn?.prvsDayAdjstmntPric);
      const value = last ?? prevSettle;
      return {
        symbol: s.symb,
        maturity: s.asset?.AsstSummry?.mtrtyCode ?? "",
        last,
        prevSettle,
        value,
        change: last === null ? 0 : last - prevSettle,
        openInterest: s.asset?.AsstSummry?.opnCtrcts ?? null,
        trades: s.asset?.AsstSummry?.tradQty ?? null,
      };
    })
    .filter((c) => c.maturity >= todayIso && Number.isFinite(c.prevSettle))
    .sort((a, b) => a.maturity.localeCompare(b.maturity));
}

export async function fetchB3Futures(asset: "DI1" | "DOL"): Promise<FutureContract[]> {
  const json = await getJson(`https://cotacao.b3.com.br/mds/api/v1/DerivativeQuotation/${asset}`, {
    retries: 3,
    timeoutMs: 15000,
  });
  return parseB3Futures(json);
}
