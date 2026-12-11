import { fmtNum, fmtPct, fmtSigned, fmtBps, fmtTime, fmtRelative, maturityLabel } from "@/lib/format";

describe("format", () => {
  it("formata números no padrão pt-BR", () => {
    expect(fmtNum(166468.45, 0)).toBe("166.468");
    expect(fmtNum(5.7423, 4)).toBe("5,7423");
    expect(fmtNum(null)).toBe("—");
  });
  it("formata variação percentual com sinal", () => {
    expect(fmtPct(0.5448)).toBe("+0,54%");
    expect(fmtPct(-1.2)).toBe("-1,20%");
    expect(fmtPct(0)).toBe("0,00%");
    expect(fmtPct(null)).toBe("—");
  });
  it("formata variação absoluta com sinal", () => {
    expect(fmtSigned(902.01, 0)).toBe("+902");
    expect(fmtSigned(-0.04, 2)).toBe("-0,04");
  });
  it("converte variação de taxa em pontos-base", () => {
    expect(fmtBps(0.0123)).toBe("+1,2bp");
    expect(fmtBps(-0.05)).toBe("-5,0bp");
  });
  it("formata horário em Brasília", () => {
    expect(fmtTime("2026-12-11T13:30:00.000Z")).toBe("10:30");
  });
  it("formata tempo relativo", () => {
    const now = new Date("2026-12-11T13:30:00Z").getTime();
    expect(fmtRelative("2026-12-11T13:29:30Z", now)).toBe("agora");
    expect(fmtRelative("2026-12-11T13:10:00Z", now)).toBe("20 min");
    expect(fmtRelative("2026-12-11T10:30:00Z", now)).toBe("3 h");
    expect(fmtRelative("2026-12-09T10:30:00Z", now)).toBe("2 d");
  });
  it("rotula vencimentos como mmm/aa", () => {
    expect(maturityLabel("2027-01-04")).toBe("jan/27");
    expect(maturityLabel("2031-07-01")).toBe("jul/31");
  });
});
