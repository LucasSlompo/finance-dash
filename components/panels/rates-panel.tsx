"use client";

import type { FocusExpectation, FutureContract, MacroIndicator } from "@/lib/types";
import { fmtBps, fmtNum, maturityLabel } from "@/lib/format";
import { pickDiVertices } from "@/lib/analytics";
import { Legend, LineChart } from "@/components/line-chart";
import { Panel } from "@/components/panel";

type Props = {
  di1: FutureContract[];
  macro: MacroIndicator[];
  focus: FocusExpectation[];
  us10y: number | null;
  right?: React.ReactNode;
};

function Tile({ label, value, sub }: { label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="border-r border-line px-2 py-1 last:border-r-0">
      <div className="text-[9px] uppercase text-dim">{label}</div>
      <div className="text-lg font-bold leading-6 text-ink">{value}</div>
      {sub && <div className="text-[9px] text-dim">{sub}</div>}
    </div>
  );
}

export function RatesPanel({ di1, macro, focus, us10y, right }: Props) {
  const selic = macro.find((m) => m.key === "selic")?.value ?? null;
  const cdi = macro.find((m) => m.key === "cdi")?.value ?? null;
  const year = String(new Date().getFullYear());
  const selicFocus = focus
    .filter((f) => f.indicator === "Selic")
    .sort((a, b) => a.year.localeCompare(b.year));
  const nextYear = selicFocus.find((f) => f.year > year) ?? selicFocus[0];
  const curve = di1.filter((c) => c.last !== null || (c.openInterest ?? 0) > 50000);
  const toX = (iso: string) => new Date(iso).getTime();
  const series = [
    {
      name: "DI hoje",
      color: "var(--color-series-1)",
      points: curve.map((c) => ({ x: toX(c.maturity), y: c.value })),
    },
    {
      name: "Ajuste D-1",
      color: "var(--color-series-2)",
      dashed: true,
      points: curve.map((c) => ({ x: toX(c.maturity), y: c.prevSettle })),
    },
  ];
  const vertices = pickDiVertices(di1, 9);
  const short = vertices[0]?.value ?? null;
  const long =
    vertices.find((v) => v.maturity.startsWith(String(new Date().getFullYear() + 9)))?.value ??
    vertices[vertices.length - 1]?.value ??
    null;

  return (
    <Panel
      code="JUROS"
      title="Juros · Selic, CDI e curva DI futuro (B3)"
      right={right}
      bodyClassName="flex flex-col overflow-hidden"
    >
      <div className="grid grid-cols-4 border-b border-line">
        <Tile label="Selic meta" value={`${fmtNum(selic, 2)}%`} sub="Copom" />
        <Tile label="CDI" value={`${fmtNum(cdi, 2)}%`} sub="a.a. (252)" />
        <Tile
          label={`Focus Selic ${nextYear?.year ?? ""}`}
          value={nextYear ? `${fmtNum(nextYear.median, 2)}%` : "—"}
          sub={nextYear?.prevMedian != null ? `sem. ant. ${fmtNum(nextYear.prevMedian, 2)}%` : "mediana"}
        />
        <Tile
          label="Inclinação DI"
          value={short != null && long != null ? fmtBps(long - short).replace("bp", "") : "—"}
          sub={`bp ${vertices[0] ? maturityLabel(vertices[0].maturity) : ""} → longo · UST10 ${fmtNum(us10y, 2)}%`}
        />
      </div>
      <div className="flex items-center justify-between px-2 pt-1">
        <span className="text-[10px] uppercase text-dim">Curva DI1 (% a.a.)</span>
        <Legend series={series} />
      </div>
      <div className="min-h-[120px] flex-1 px-1">
        <LineChart
          ariaLabel="Curva de juros DI futuro"
          fill
          series={series}
          formatX={(x) => maturityLabel(new Date(x).toISOString().slice(0, 10))}
          formatY={(y) => fmtNum(y, 2)}
        />
      </div>
      <table className="w-full shrink-0 text-[11px] leading-[17px]">
        <thead className="text-[10px] text-dim">
          <tr>
            <th className="px-2 text-left font-normal">Vértice</th>
            <th className="px-1 text-left font-normal">Venc.</th>
            <th className="px-1 text-right font-normal">Taxa</th>
            <th className="px-1 text-right font-normal">Ajuste D-1</th>
            <th className="px-2 text-right font-normal">Var.</th>
          </tr>
        </thead>
        <tbody>
          {vertices.map((v) => (
            <tr key={v.symbol} className="border-t border-[#191919]">
              <td className="px-2 text-ink">{v.symbol}</td>
              <td className="px-1 text-dim">{maturityLabel(v.maturity)}</td>
              <td className="px-1 text-right text-ink">{fmtNum(v.value, 3)}</td>
              <td className="px-1 text-right text-dim">{fmtNum(v.prevSettle, 3)}</td>
              <td
                className={`px-2 text-right ${v.change > 0 ? "text-down" : v.change < 0 ? "text-up" : "text-dim"}`}
                title="Alta de taxa em vermelho (preço do título cai)"
              >
                {v.last === null
                  ? "s/ neg."
                  : `${v.change > 0 ? "▲" : v.change < 0 ? "▼" : ""}${fmtBps(v.change)}`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
