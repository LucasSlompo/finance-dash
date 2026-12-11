import di1 from "./fixtures/b3-di1.json";
import dol from "./fixtures/b3-dol.json";
import { parseB3Futures } from "@/lib/sources/b3";

describe("parseB3Futures", () => {
  it("retorna só contratos futuros, ordenados por vencimento", () => {
    const c = parseB3Futures(di1);
    expect(c.length).toBe(8);
    expect(c.every((x) => x.symbol.startsWith("DI1"))).toBe(true);
    const mats = c.map((x) => x.maturity);
    expect([...mats].sort()).toEqual(mats);
    expect(c[0].symbol).toBe("DI1F27");
  });

  it("calcula a variação contra o ajuste anterior", () => {
    const first = parseB3Futures(di1)[0];
    expect(first.last).toBeCloseTo(13.654);
    expect(first.prevSettle).toBeCloseTo(13.653);
    expect(first.value).toBeCloseTo(13.654);
    expect(first.change).toBeCloseTo(0.001, 5);
    expect(first.openInterest).toBeGreaterThan(0);
  });

  it("usa o ajuste anterior quando o contrato ainda não negociou", () => {
    const noTrade = parseB3Futures(dol).find((x) => x.last === null)!;
    expect(noTrade).toBeDefined();
    expect(noTrade.value).toBe(noTrade.prevSettle);
    expect(noTrade.change).toBe(0);
  });

  it("descarta contratos já vencidos", () => {
    const c = parseB3Futures(di1, new Date("2027-01-10"));
    expect(c.find((x) => x.symbol === "DI1F27")).toBeUndefined();
  });

  it("lança erro se o status não for OK", () => {
    expect(() => parseB3Futures({ BizSts: { cd: "NOK" } })).toThrow();
  });
});
