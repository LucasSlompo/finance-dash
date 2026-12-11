import type { FocusExpectation, MacroIndicator } from "@/lib/types";
import { fmtNum, fmtSigned, refDateLabel } from "@/lib/format";
import { Panel } from "@/components/panel";

const SHOWN = ["ipca12m", "ipcam", "igpm", "pibyoy", "pibqoq", "ibcbr", "desemprego", "divida"];

const FOCUS_ROWS: { key: string; label: string; digits: number }[] = [
  { key: "IPCA", label: "IPCA (%)", digits: 2 },
  { key: "PIB Total", label: "PIB (%)", digits: 2 },
  { key: "Selic", label: "Selic (%)", digits: 2 },
  { key: "Câmbio", label: "Câmbio (R$)", digits: 2 },
  { key: "Taxa de desocupação", label: "Desemprego (%)", digits: 1 },
];

function Trend({ curr, prev }: { curr: number; prev: number | null }) {
  if (prev == null || Math.abs(curr - prev) < 1e-9) return <span className="text-dim">=</span>;
  return (
    <span className="text-amber" title={`semana anterior: ${fmtNum(prev, 2)}`}>
      {curr > prev ? "▲" : "▼"}
    </span>
  );
}

export function MacroPanel({
  indicators,
  focus,
  right,
}: {
  indicators: MacroIndicator[];
  focus: FocusExpectation[];
  right?: React.ReactNode;
}) {
  const shown = SHOWN.flatMap((k) => indicators.filter((i) => i.key === k));
  const years = [...new Set(focus.map((f) => f.year))].sort().slice(0, 2);
  const focusDate = focus[0]?.date;
  return (
    <Panel code="ECO" title="Macro Brasil · atividade, inflação, emprego" right={right}>
      <div className="grid grid-cols-4 gap-px bg-line">
        {shown.map((i) => (
          <div key={i.key} className="bg-panel px-2 py-1" title={`Fonte: ${i.source}`}>
            <div className="truncate text-[9px] uppercase text-dim">{i.label}</div>
            <div className="text-base font-bold leading-5 text-ink">
              {i.value == null ? "—" : fmtNum(i.value, i.unit === "pts" ? 1 : 2)}
              <span className="ml-0.5 text-[9px] font-normal text-dim">{i.unit === "pts" ? "" : i.unit}</span>
            </div>
            <div className="flex justify-between text-[9px] text-dim">
              <span>{refDateLabel(i.date)}</span>
              {i.value != null && i.prev != null && (
                <span>
                  {i.unit === "pts"
                    ? `m/m ${fmtSigned(((i.value - i.prev) / i.prev) * 100, 2)}%`
                    : `ant. ${fmtNum(i.prev, 2)}`}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between px-2 pt-1.5 text-[10px] uppercase">
        <span className="text-amber">Expectativas · Boletim Focus (mediana)</span>
        <span className="normal-case text-dim">
          {focusDate ? `de ${focusDate.split("-").reverse().join("/")}` : ""}
        </span>
      </div>
      {focus.length === 0 ? (
        <p className="p-2 text-xs text-dim">Focus indisponível.</p>
      ) : (
        <table className="w-full text-[11px] leading-[18px]">
          <thead className="text-[10px] text-dim">
            <tr>
              <th className="px-2 text-left font-normal">Indicador</th>
              {years.map((y) => (
                <th key={y} className="px-2 text-right font-normal">
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FOCUS_ROWS.map((r) => (
              <tr key={r.key} className="border-t border-[#191919]">
                <td className="px-2 text-ink">{r.label}</td>
                {years.map((y) => {
                  const f = focus.find((x) => x.indicator === r.key && x.year === y);
                  return (
                    <td key={y} className="px-2 text-right text-ink">
                      {f ? (
                        <>
                          {fmtNum(f.median, r.digits)} <Trend curr={f.median} prev={f.prevMedian} />
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
