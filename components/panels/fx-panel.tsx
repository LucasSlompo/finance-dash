"use client";

import type { FutureContract, MacroIndicator, Quote } from "@/lib/types";
import { fmtNum, fmtPct, maturityLabel } from "@/lib/format";
import { forwardPoints } from "@/lib/analytics";
import { Change, Flash } from "@/components/change";
import { Panel } from "@/components/panel";
import { QuoteTable } from "@/components/quote-table";

type Props = {
  fx: Quote[];
  dol: FutureContract[];
  macro: MacroIndicator[];
  focusCambio: { year: string; median: number }[];
  right?: React.ReactNode;
};

export function FxPanel({ fx, dol, macro, focusCambio, right }: Props) {
  const usd = fx.find((q) => q.symbol === "USDBRL=X") ?? null;
  const ptax = macro.find((m) => m.key === "ptax");
  const futures = dol.slice(0, 6);
  return (
    <Panel code="FX" title="Dólar · spot, PTAX e futuro (B3)" right={right} bodyClassName="flex flex-col">
      <div className="flex items-end gap-3 border-b border-line px-2 py-1">
        <div>
          <div className="text-[9px] uppercase text-dim">USD/BRL spot</div>
          <Flash value={usd?.price ?? 0} className="text-2xl font-bold text-ink">
            {fmtNum(usd?.price, 4)}
          </Flash>
        </div>
        <div className="pb-1 text-sm">
          <Change value={usd?.changePct} />
        </div>
        <div className="ml-auto text-right text-[10px] text-dim">
          <div>
            PTAX <span className="text-ink">{fmtNum(ptax?.value, 4)}</span>
          </div>
          <div>
            Focus fim de ano{" "}
            {focusCambio.map((f) => (
              <span key={f.year} className="ml-1 text-ink">
                {f.year.slice(2)}: {fmtNum(f.median, 2)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <table className="w-full text-[11px] leading-[17px]">
        <thead className="text-[10px] text-dim">
          <tr>
            <th className="px-2 text-left font-normal">DOL fut.</th>
            <th className="px-1 text-right font-normal">R$/US$</th>
            <th className="px-1 text-right font-normal">Var. %</th>
            <th
              className="px-2 text-right font-normal"
              title="Prêmio sobre o spot (cupom + diferencial de juros)"
            >
              Prêmio
            </th>
          </tr>
        </thead>
        <tbody>
          {futures.map((c) => {
            const fp = usd ? forwardPoints(c.value, usd.price) : null;
            return (
              <tr key={c.symbol} className="border-t border-[#191919]">
                <td className="px-2 text-ink">
                  {c.symbol} <span className="text-dim">{maturityLabel(c.maturity)}</span>
                </td>
                <td className="px-1 text-right text-ink">{fmtNum(c.value / 1000, 4)}</td>
                <td className="px-1 text-right">
                  {c.last === null ? (
                    <span className="text-dim">s/ neg.</span>
                  ) : (
                    <Change value={(c.change / c.prevSettle) * 100} />
                  )}
                </td>
                <td className="px-2 text-right text-dim">{fp ? fmtPct(fp.premiumPct) : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-1 border-t border-line">
        <QuoteTable quotes={fx.filter((q) => q.symbol !== "USDBRL=X")} />
      </div>
    </Panel>
  );
}
