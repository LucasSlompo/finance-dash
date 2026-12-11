"use client";

import type { CurvesData, MacroData, MarketData } from "@/lib/dashboard";
import type { NewsItem, Sourced } from "@/lib/types";
import { usePoll } from "@/hooks/use-poll";
import { Clock } from "@/components/clock";
import { Panel, SourceStatus } from "@/components/panel";
import { QuoteTable } from "@/components/quote-table";
import { TickerTape } from "@/components/ticker-tape";
import { IbovPanel } from "@/components/panels/ibov-panel";
import { RatesPanel } from "@/components/panels/rates-panel";
import { FxPanel } from "@/components/panels/fx-panel";
import { MacroPanel } from "@/components/panels/macro-panel";
import { NewsPanel } from "@/components/panels/news-panel";
import { WatchlistPanel } from "@/components/panels/watchlist-panel";

export type TerminalProps = {
  market: Sourced<MarketData>;
  curves: Sourced<CurvesData>;
  macro: Sourced<MacroData>;
  news: Sourced<NewsItem[]>;
  refresh: { market: number; curves: number; news: number; macro: number };
};

function status<T>(s: Sourced<T>) {
  return <SourceStatus updatedAt={s.updatedAt} stale={s.stale} error={s.error} />;
}

export function Terminal(props: TerminalProps) {
  const market = usePoll("/api/market", props.refresh.market, props.market);
  const curves = usePoll("/api/curves", props.refresh.curves, props.curves);
  const macro = usePoll("/api/macro", props.refresh.macro, props.macro);
  const news = usePoll("/api/news", props.refresh.news, props.news);

  const m = market.data.data;
  const c = curves.data.data;
  const mc = macro.data.data;
  const year = String(new Date().getFullYear());
  const focusCambio = mc.focus
    .filter((f) => f.indicator === "Câmbio")
    .sort((a, b) => a.year.localeCompare(b.year))
    .map((f) => ({ year: f.year, median: f.median }));
  const us10y = m.commodities.find((q) => q.symbol === "^TNX")?.price ?? null;
  const tape = [
    ...m.indicesBr.slice(0, 1),
    ...m.fx.slice(0, 2),
    ...m.indicesGlobal,
    ...m.commodities,
    ...m.watchlist,
  ];

  return (
    <div className="flex h-dvh min-h-[720px] flex-col overflow-hidden max-wide:h-auto max-wide:overflow-visible">
      <header className="flex h-7 shrink-0 items-center gap-3 border-b border-line bg-black px-2">
        <h1 className="text-sm font-bold tracking-widest text-amber">
          FINANCE<span className="text-ink">DASH</span>
        </h1>
        <span className="hidden text-[10px] text-dim md:inline">terminal de mercado · BR</span>
        <div className="ml-auto">
          <Clock />
        </div>
      </header>
      <TickerTape quotes={tape} />

      <main className="grid min-h-0 flex-1 grid-cols-1 gap-1 p-1 lg:grid-cols-2 wide:grid-cols-[21fr_27fr_28fr_24fr]">
        {/* Coluna 1: índices + commodities */}
        <div className="flex min-h-0 flex-col gap-1">
          <Panel
            code="IDX"
            title="Índices · Brasil e mundo"
            right={status(market.data)}
            className="wide:flex-[4]"
          >
            <QuoteTable quotes={m.indicesBr} />
            <div className="border-t border-line" />
            <QuoteTable quotes={m.indicesGlobal} />
          </Panel>
          <Panel
            code="CMDTY"
            title="Commodities · cripto · UST"
            right={status(market.data)}
            className="wide:flex-[4]"
          >
            <QuoteTable quotes={m.commodities} />
          </Panel>
        </div>
        {/* Coluna 2: IBOV + ações selecionadas */}
        <div className="flex min-h-0 flex-col gap-1">
          <div className="flex min-h-[260px] flex-col wide:flex-[2]">
            <IbovPanel ibov={m.ibov} right={status(market.data)} />
          </div>
          <div className="flex min-h-[320px] flex-col wide:flex-[3]">
            <WatchlistPanel quotes={m.watchlist} onChanged={market.refresh} right={status(market.data)} />
          </div>
        </div>
        {/* Coluna 3: juros + dólar */}
        <div className="flex min-h-0 flex-col gap-1">
          <div className="flex min-h-0 flex-col wide:flex-[7]">
            <RatesPanel
              di1={c.di1}
              macro={mc.indicators}
              focus={mc.focus.filter((f) => f.indicator === "Selic" && f.year >= year)}
              us10y={us10y}
              right={status(curves.data)}
            />
          </div>
          <div className="flex min-h-0 flex-col wide:flex-[5]">
            <FxPanel
              fx={m.fx}
              dol={c.dol}
              macro={mc.indicators}
              focusCambio={focusCambio}
              right={status(curves.data)}
            />
          </div>
        </div>
        {/* Coluna 4: notícias + macro */}
        <div className="flex min-h-0 flex-col gap-1">
          <div className="flex h-[34rem] flex-col wide:h-auto wide:min-h-0 wide:flex-1">
            <NewsPanel news={news.data.data} right={status(news.data)} />
          </div>
          <div className="flex shrink-0 flex-col">
            <MacroPanel indicators={mc.indicators} focus={mc.focus} right={status(macro.data)} />
          </div>
        </div>
      </main>

      <footer className="flex shrink-0 flex-wrap items-center gap-x-3 border-t border-line bg-black px-2 text-[9px] leading-4 text-dim">
        <span>
          Fontes: B3 (DI1/DOL futuro), Yahoo Finance (ações, índices, moedas, commodities), BCB (SGS, Focus),
          IBGE (SIDRA), InfoMoney e Google News.
        </span>
        <span className="ml-auto">
          Cotações de ações da B3 podem ter atraso de até 15 min. Atualização: mercado{" "}
          {props.refresh.market / 1000}s · juros/DOL {props.refresh.curves / 1000}s · notícias{" "}
          {props.refresh.news / 1000}s · macro {props.refresh.macro / 60000}min.
        </span>
      </footer>
    </div>
  );
}
