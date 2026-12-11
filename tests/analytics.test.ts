import { marketStatus, pickDiVertices, pctChange, forwardPoints } from "@/lib/analytics";
import type { FutureContract } from "@/lib/types";

const fc = (symbol: string, maturity: string, value: number): FutureContract => ({
  symbol,
  maturity,
  last: value,
  prevSettle: value,
  value,
  change: 0,
  openInterest: 1,
  trades: 1,
});

describe("marketStatus", () => {
  // Horários em UTC; B3 = UTC-3
  it("aberto em dia útil durante o pregão", () => {
    expect(marketStatus(new Date("2026-12-11T15:00:00Z")).open).toBe(true);
  });
  it("fechado antes das 10h e depois das 18h de Brasília", () => {
    expect(marketStatus(new Date("2026-12-11T12:30:00Z")).open).toBe(false);
    expect(marketStatus(new Date("2026-12-11T21:30:00Z")).open).toBe(false);
  });
  it("fechado no fim de semana", () => {
    const s = marketStatus(new Date("2026-12-12T15:00:00Z"));
    expect(s.open).toBe(false);
    expect(s.label).toMatch(/fechado/i);
  });
});

describe("pickDiVertices", () => {
  it("pega o primeiro vencimento e os contratos de janeiro dos anos seguintes", () => {
    const curve = [
      fc("DI1F27", "2027-01-04", 13.6),
      fc("DI1G27", "2027-02-01", 13.6),
      fc("DI1N27", "2027-07-01", 13.7),
      fc("DI1F28", "2028-01-03", 13.7),
      fc("DI1J28", "2028-04-03", 13.7),
      fc("DI1F29", "2029-01-02", 13.8),
      fc("DI1F31", "2031-01-02", 14.1),
    ];
    expect(pickDiVertices(curve, 10).map((c) => c.symbol)).toEqual([
      "DI1F27",
      "DI1N27",
      "DI1F28",
      "DI1F29",
      "DI1F31",
    ]);
  });
  it("respeita o limite", () => {
    const curve = [
      fc("DI1F27", "2027-01-04", 1),
      fc("DI1F28", "2028-01-03", 1),
      fc("DI1F29", "2029-01-02", 1),
    ];
    expect(pickDiVertices(curve, 2)).toHaveLength(2);
  });
});

describe("pctChange", () => {
  it("calcula variação percentual e trata base zero/nula", () => {
    expect(pctChange(110, 100)).toBeCloseTo(10);
    expect(pctChange(1, 0)).toBeNull();
    expect(pctChange(1, null)).toBeNull();
  });
});

describe("forwardPoints", () => {
  it("converte o DOL (pontos por US$1.000) em R$/US$ e calcula o prêmio sobre o spot", () => {
    const r = forwardPoints(5759, 5.7423);
    expect(r.price).toBeCloseTo(5.759);
    expect(r.premiumPct).toBeCloseTo(0.2908, 3);
  });
});
