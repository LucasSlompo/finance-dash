import type { Quote } from "@/lib/types";
import { fmtNum } from "@/lib/format";
import { Change, Flash } from "@/components/change";
import { Sparkline } from "@/components/sparkline";

export function digitsFor(q: Pick<Quote, "price" | "symbol">) {
  if (q.symbol.endsWith("=X") && q.price < 50) return 4;
  if (q.price >= 10000) return 0;
  return 2;
}

type Props = {
  quotes: Quote[];
  onRemove?: (symbol: string) => void;
  showTicker?: boolean;
};

export function QuoteTable({ quotes, onRemove, showTicker = false }: Props) {
  if (quotes.length === 0) {
    return <p className="p-2 text-xs text-dim">Sem cotações no momento.</p>;
  }
  return (
    <table className="w-full table-fixed text-[11px] leading-[18px]">
      <colgroup>
        <col />
        <col className="w-[22%]" />
        <col className="w-[17%]" />
        <col className="w-[15%]" />
        <col className="w-[64px]" />
        {onRemove && <col className="w-4" />}
      </colgroup>
      <thead className="sticky top-0 bg-panel text-[10px] text-dim">
        <tr>
          <th className="px-2 text-left font-normal">Ativo</th>
          <th className="px-1 text-right font-normal">Último</th>
          <th className="px-1 text-right font-normal">Var.</th>
          <th className="px-1 text-right font-normal">%</th>
          <th className="px-2 text-right font-normal">Dia</th>
          {onRemove && <th className="w-4" />}
        </tr>
      </thead>
      <tbody>
        {quotes.map((q) => {
          const d = digitsFor(q);
          return (
            <tr key={q.symbol} className="group border-t border-[#191919] hover:bg-[#161616]">
              <td className="truncate px-2 text-ink" title={`${q.name} (${q.symbol})`}>
                {showTicker ? q.symbol.replace(/\.SA$/, "") : q.name}
              </td>
              <td className="px-1 text-right">
                <Flash value={q.price}>{fmtNum(q.price, d)}</Flash>
              </td>
              <td className="px-1 text-right">
                <Change value={q.change} kind="abs" digits={d} />
              </td>
              <td className="px-1 text-right">
                <Change value={q.changePct} />
              </td>
              <td className="pr-1 text-right">
                <Sparkline values={q.spark} baseline={q.prevClose} />
              </td>
              {onRemove && (
                <td className="pr-1 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(q.symbol)}
                    className="text-dim opacity-0 hover:text-down group-hover:opacity-100 focus:opacity-100"
                    aria-label={`Remover ${q.symbol}`}
                    title="Remover"
                  >
                    ×
                  </button>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
