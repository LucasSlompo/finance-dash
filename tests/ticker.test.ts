import { normalizeTicker, displayTicker } from "@/lib/ticker";

describe("normalizeTicker", () => {
  it.each([
    ["petr4", "PETR4.SA"],
    [" BOVA11 ", "BOVA11.SA"],
    ["PETR4.SA", "PETR4.SA"],
    ["^BVSP", "^BVSP"],
    ["USDBRL=X", "USDBRL=X"],
    ["AAPL", "AAPL"],
  ])("%s -> %s", (input, out) => {
    expect(normalizeTicker(input)).toBe(out);
  });

  it("rejeita entradas com caracteres inválidos", () => {
    expect(() => normalizeTicker("DROP TABLE;")).toThrow();
    expect(() => normalizeTicker("")).toThrow();
  });

  it("remove o sufixo .SA para exibição", () => {
    expect(displayTicker("PETR4.SA")).toBe("PETR4");
  });
});
