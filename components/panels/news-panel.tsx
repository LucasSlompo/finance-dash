"use client";

import { useNow } from "@/hooks/use-now";
import type { NewsItem } from "@/lib/types";
import { fmtRelative, fmtTime } from "@/lib/format";
import { Panel } from "@/components/panel";

export function NewsPanel({ news, right }: { news: NewsItem[]; right?: React.ReactNode }) {
  // null até hidratar no cliente: evita divergência no tempo relativo
  const now = useNow(30_000);
  return (
    <Panel code="NEWS" title="Notícias · mercado e economia" right={right}>
      {news.length === 0 ? (
        <p className="p-2 text-xs text-dim">Sem notícias no momento.</p>
      ) : (
        <ul className="text-[11px]">
          {news.map((n) => {
            const fresh = now != null && now - new Date(n.publishedAt).getTime() < 30 * 60e3;
            return (
              <li key={n.link} className="border-b border-[#191919] px-2 py-1 hover:bg-[#161616]">
                <a href={n.link} target="_blank" rel="noreferrer noopener" className="block">
                  <div className="flex gap-2 text-[9px] uppercase text-dim">
                    <span className={fresh ? "text-amber" : ""}>
                      {fmtTime(n.publishedAt)}
                      {now != null && ` · ${fmtRelative(n.publishedAt, now)}`}
                    </span>
                    <span className="truncate">{n.source}</span>
                  </div>
                  <div className="leading-snug text-ink">{n.title}</div>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
