"use client";

import type { Quote } from "@/lib/types";
import { fmtNum, fmtTime } from "@/lib/format";
import { Change, Flash } from "@/components/change";
import { LineChart } from "@/components/line-chart";
import { Panel } from "@/components/panel";

export function IbovPanel({ ibov, right }: { ibov: Quote | null; right?: React.ReactNode }) {
  if (!ibov) {
    return (
      <Panel code="IBOV" title="Ibovespa" right={right}>
        <p className="p-2 text-xs text-dim">Cotação indisponível no momento.</p>
      </Panel>
    );
  }
  const n = ibov.spark.length;
  const points = ibov.spark.map((y, i) => ({ x: ibov.sparkTimes[i], y }));
  const hi = n ? Math.max(...ibov.spark) : null;
  const lo = n ? Math.min(...ibov.spark) : null;
  return (
    <Panel code="IBOV" title="Ibovespa · intradiário" right={right} bodyClassName="flex flex-col px-2 pb-1">
      <div className="flex items-baseline gap-3 pt-1">
        <Flash value={ibov.price} className="text-3xl font-bold text-ink">
          {fmtNum(ibov.price, 0)}
        </Flash>
        <Change value={ibov.change} kind="abs" digits={0} className="text-base" />
        <Change value={ibov.changePct} className="text-base font-semibold" />
      </div>
      <div className="flex gap-4 text-[10px] text-dim">
        <span>
          FECH. ANT. <span className="text-ink">{fmtNum(ibov.prevClose, 0)}</span>
        </span>
        <span>
          MÁX <span className="text-ink">{fmtNum(hi, 0)}</span>
        </span>
        <span>
          MÍN <span className="text-ink">{fmtNum(lo, 0)}</span>
        </span>
        <span className="ml-auto">últ. {fmtTime(ibov.time)}</span>
      </div>
      <div className="min-h-[140px] flex-1 pt-1">
        <LineChart
          ariaLabel="Ibovespa intradiário"
          fill
          series={[{ name: "Ibovespa", color: "var(--color-series-1)", points }]}
          reference={{ y: ibov.prevClose, label: "fech. anterior" }}
          formatX={(x) => fmtTime(new Date(x).toISOString())}
          formatY={(y) => fmtNum(y / 1000, 1) + "k"}
        />
      </div>
    </Panel>
  );
}
