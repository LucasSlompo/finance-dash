"use client";

import { useState } from "react";
import type { Quote } from "@/lib/types";
import { Panel } from "@/components/panel";
import { QuoteTable } from "@/components/quote-table";

type SortKey = "lista" | "alta" | "baixa";

export function WatchlistPanel({
  quotes,
  onChanged,
  right,
}: {
  quotes: Quote[];
  onChanged: () => void;
  right?: React.ReactNode;
}) {
  const [symbol, setSymbol] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sort, setSort] = useState<SortKey>("lista");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!symbol.trim()) return;
    setBusy(true);
    setError(null);
    const res = await fetch("/api/watchlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol }),
    });
    setBusy(false);
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? "Erro ao adicionar");
      return;
    }
    setSymbol("");
    onChanged();
  }

  async function remove(s: string) {
    await fetch(`/api/watchlist?symbol=${encodeURIComponent(s)}`, { method: "DELETE" });
    onChanged();
  }

  const sorted =
    sort === "lista"
      ? quotes
      : [...quotes].sort((a, b) => (sort === "alta" ? b.changePct - a.changePct : a.changePct - b.changePct));

  return (
    <Panel
      code="EQS"
      title="Ações selecionadas"
      right={
        <>
          <div className="flex" role="group" aria-label="Ordenar">
            {(["lista", "alta", "baixa"] as SortKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSort(k)}
                className={`px-1 text-[10px] ${sort === k ? "text-amber" : "text-dim hover:text-ink"}`}
                aria-pressed={sort === k}
              >
                {k}
              </button>
            ))}
          </div>
          {right}
        </>
      }
      bodyClassName="flex flex-col"
    >
      <form onSubmit={add} className="flex shrink-0 gap-1 border-b border-line p-1">
        <label htmlFor="add-ticker" className="sr-only">
          Adicionar ativo
        </label>
        <input
          id="add-ticker"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          placeholder="+ ticker (ex.: MGLU3, AAPL, BTC-USD)"
          className="min-w-0 flex-1 border border-line bg-black px-1.5 text-[11px] uppercase text-ink placeholder:normal-case placeholder:text-[#555] focus:border-amber focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="bg-amber px-2 text-[11px] font-bold text-black disabled:opacity-50"
        >
          {busy ? "…" : "ADD"}
        </button>
      </form>
      {error && <p className="px-2 text-[10px] text-down">{error}</p>}
      <div className="thin-scroll min-h-0 flex-1 overflow-auto">
        <QuoteTable quotes={sorted} onRemove={remove} showTicker />
      </div>
    </Panel>
  );
}
