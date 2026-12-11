import type { FutureContract } from "@/lib/types";

/** Pregão regular da B3 (ações): 10h–17h55 de Brasília, dias úteis (feriados não considerados). */
export function marketStatus(now: Date = new Date()): { open: boolean; label: string } {
  const brt = new Date(now.getTime() - 3 * 3600e3);
  const day = brt.getUTCDay();
  const minutes = brt.getUTCHours() * 60 + brt.getUTCMinutes();
  if (day === 0 || day === 6) return { open: false, label: "B3 FECHADO · fim de semana" };
  if (minutes < 10 * 60) return { open: false, label: "B3 PRÉ-ABERTURA" };
  if (minutes >= 18 * 60) return { open: false, label: "B3 FECHADO" };
  if (minutes >= 17 * 60 + 55) return { open: false, label: "B3 CALL DE FECHAMENTO" };
  return { open: true, label: "B3 ABERTO" };
}

/**
 * Vértices de referência da curva DI: o primeiro vencimento, o de julho do primeiro ano
 * e os de janeiro dos anos seguintes (os mais líquidos).
 */
export function pickDiVertices(curve: FutureContract[], limit = 10): FutureContract[] {
  if (curve.length === 0) return [];
  const firstYear = curve[0].maturity.slice(0, 4);
  const out = curve.filter(
    (c, i) =>
      i === 0 ||
      c.maturity.slice(5, 7) === "01" ||
      (c.maturity.slice(0, 4) === firstYear && c.maturity.slice(5, 7) === "07"),
  );
  return out.slice(0, limit);
}

export function pctChange(curr: number | null, prev: number | null): number | null {
  if (curr == null || prev == null || prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}

/** DOL futuro é cotado em R$ por US$ 1.000. */
export function forwardPoints(dolPoints: number, spot: number) {
  const price = dolPoints / 1000;
  return { price, premiumPct: ((price - spot) / spot) * 100 };
}
