import type { Quote } from "@/lib/types";
import { fmtNum } from "@/lib/format";
import { Change } from "@/components/change";
import { digitsFor } from "@/components/quote-table";

export function TickerTape({ quotes }: { quotes: Quote[] }) {
  if (quotes.length === 0) return <div className="h-5 border-b border-line" />;
  const items = [...quotes, ...quotes];
  return (
    <div
      className="h-5 overflow-hidden border-b border-line bg-black text-[11px] leading-5"
      aria-label="Cotações em destaque"
    >
      <div className="tape flex w-max whitespace-nowrap">
        {items.map((q, i) => (
          <span key={`${q.symbol}-${i}`} className="px-3" aria-hidden={i >= quotes.length}>
            <span className="text-amber">{q.name}</span>{" "}
            <span className="text-ink">{fmtNum(q.price, digitsFor(q))}</span> <Change value={q.changePct} />
          </span>
        ))}
      </div>
    </div>
  );
}
