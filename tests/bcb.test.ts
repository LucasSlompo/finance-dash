import sgs from "./fixtures/bcb-ipca12m.json";
import focus from "./fixtures/focus.json";
import sidra from "./fixtures/sidra-pib.json";
import { parseSgs, parseFocus, parseSidra, annualizeDailyRate } from "@/lib/sources/bcb";

describe("parseSgs", () => {
  it("converte datas dd/mm/aaaa para ISO e valores para número", () => {
    const obs = parseSgs(sgs);
    expect(obs).toHaveLength(3);
    expect(obs[obs.length - 1].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof obs[0].value).toBe("number");
  });

  it("ordena por data mesmo quando a API devolve fora de ordem", () => {
    const obs = parseSgs([
      { data: "01/10/2026", valor: "83.70" },
      { data: "01/09/2026", valor: "82.95" },
    ]);
    expect(obs.map((o) => o.date)).toEqual(["2026-09-01", "2026-10-01"]);
  });

  it("lança erro quando a resposta não é uma lista (bloqueio/HTML)", () => {
    expect(() => parseSgs("<html>")).toThrow();
  });
});

describe("annualizeDailyRate", () => {
  it("anualiza taxa diária em base 252", () => {
    expect(annualizeDailyRate(0.050788)).toBeCloseTo(13.65, 1);
  });
});

describe("parseFocus", () => {
  it("pega a mediana mais recente por indicador/ano e a da semana anterior", () => {
    const rows = parseFocus(focus);
    const ipca26 = rows.find((r) => r.indicator === "IPCA" && r.year === "2026")!;
    expect(ipca26.median).toBeCloseTo(5.1822);
    expect(ipca26.date).toBe("2026-12-04");
    expect(ipca26.prevMedian).not.toBeNull();
    expect(rows.some((r) => r.indicator === "Selic")).toBe(true);
  });
});

describe("parseSidra", () => {
  it("ignora o cabeçalho e devolve observações por período", () => {
    const obs = parseSidra(sidra);
    expect(obs.length).toBe(2);
    expect(obs[obs.length - 1].date).toBe("2026-Q3");
    expect(obs[obs.length - 1].value).toBeCloseTo(1.1);
  });
});
