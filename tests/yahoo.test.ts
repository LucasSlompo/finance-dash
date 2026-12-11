import fixture from "./fixtures/yahoo-bvsp.json";
import { parseYahooChart } from "@/lib/sources/yahoo";

describe("parseYahooChart", () => {
  it("extrai preço, variação e sparkline do gráfico intradiário", () => {
    const q = parseYahooChart(fixture);
    expect(q.symbol).toBe("^BVSP");
    expect(q.name).toBe("IBOVESPA");
    expect(q.price).toBeCloseTo(166468.45);
    expect(q.prevClose).toBeCloseTo(165566.44);
    expect(q.change).toBeCloseTo(902.01, 1);
    expect(q.changePct).toBeCloseTo(0.5448, 3);
    expect(q.spark).toHaveLength(5);
    expect(q.time).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("descarta pontos nulos da sparkline", () => {
    const f = structuredClone(fixture);
    f.chart.result[0].indicators.quote[0].close[1] = null as unknown as number;
    const q = parseYahooChart(f);
    expect(q.spark).toHaveLength(4);
    expect(q.sparkTimes).toHaveLength(4);
    expect(q.sparkTimes[1]).toBe(f.chart.result[0].timestamp[2] * 1000);
  });

  it("lança erro quando a resposta não tem resultado", () => {
    expect(() => parseYahooChart({ chart: { result: null, error: { code: "Not Found" } } })).toThrow(
      /Not Found/,
    );
  });

  it("aceita nome amigável sobrescrito", () => {
    expect(parseYahooChart(fixture, "Ibovespa").name).toBe("Ibovespa");
  });
});
