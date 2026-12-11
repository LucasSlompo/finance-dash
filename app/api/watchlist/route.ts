import { refreshMarket } from "@/lib/dashboard";
import { addToWatchlist, listWatchlist, removeFromWatchlist } from "@/models/watchlist";

export async function GET() {
  return Response.json(await listWatchlist());
}

export async function POST(request: Request) {
  let body: { symbol?: unknown; label?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }
  if (typeof body.symbol !== "string") {
    return Response.json({ error: "Informe o código do ativo" }, { status: 400 });
  }
  try {
    const item = await addToWatchlist({
      symbol: body.symbol,
      label: typeof body.label === "string" ? body.label : undefined,
    });
    await refreshMarket();
    return Response.json(item, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "Código inválido") {
      return Response.json({ error: e.message }, { status: 400 });
    }
    throw e;
  }
}

export async function DELETE(request: Request) {
  const symbol = new URL(request.url).searchParams.get("symbol");
  if (!symbol) return Response.json({ error: "Informe ?symbol=" }, { status: 400 });
  try {
    const removed = await removeFromWatchlist(symbol);
    if (removed) await refreshMarket();
    return removed
      ? new Response(null, { status: 204 })
      : Response.json({ error: "Não encontrado" }, { status: 404 });
  } catch {
    return Response.json({ error: "Código inválido" }, { status: 400 });
  }
}
