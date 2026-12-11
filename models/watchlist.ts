import { getPool } from "@/lib/db";
import { normalizeTicker, displayTicker } from "@/lib/ticker";

export type WatchItem = { symbol: string; label: string; position: number };

export async function listWatchlist(): Promise<WatchItem[]> {
  const { rows } = await getPool().query<WatchItem>(
    "SELECT symbol, label, position FROM watchlist ORDER BY position, id LIMIT 60",
  );
  return rows;
}

export async function addToWatchlist(input: { symbol: string; label?: string }): Promise<WatchItem> {
  const symbol = normalizeTicker(input.symbol);
  const label = (input.label?.trim() || displayTicker(symbol)).slice(0, 48);
  const { rows } = await getPool().query<WatchItem>(
    `INSERT INTO watchlist (symbol, label, position)
     VALUES ($1, $2, COALESCE((SELECT MAX(position) + 1 FROM watchlist), 0))
     ON CONFLICT (symbol) DO UPDATE SET label = EXCLUDED.label
     RETURNING symbol, label, position`,
    [symbol, label],
  );
  return rows[0];
}

export async function removeFromWatchlist(symbol: string): Promise<boolean> {
  const { rowCount } = await getPool().query("DELETE FROM watchlist WHERE symbol = $1", [
    normalizeTicker(symbol),
  ]);
  return (rowCount ?? 0) > 0;
}

export async function clearWatchlist(): Promise<void> {
  await getPool().query("TRUNCATE watchlist RESTART IDENTITY");
}
