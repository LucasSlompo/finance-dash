import { addToWatchlist, clearWatchlist, listWatchlist, removeFromWatchlist } from "@/models/watchlist";
import { GET, POST, DELETE } from "@/app/api/watchlist/route";
import { closePool } from "@/lib/db";

beforeEach(async () => {
  await clearWatchlist();
});

afterAll(async () => {
  await closePool();
});

describe("models/watchlist", () => {
  it("adiciona normalizando o ticker e mantém a ordem de inserção", async () => {
    await addToWatchlist({ symbol: "petr4" });
    await addToWatchlist({ symbol: "VALE3", label: "Vale" });
    const list = await listWatchlist();
    expect(list.map((x) => x.symbol)).toEqual(["PETR4.SA", "VALE3.SA"]);
    expect(list[0].label).toBe("PETR4");
    expect(list[1].label).toBe("Vale");
  });

  it("não duplica o mesmo ativo (atualiza o rótulo)", async () => {
    await addToWatchlist({ symbol: "PETR4" });
    await addToWatchlist({ symbol: "PETR4.SA", label: "Petrobras" });
    const list = await listWatchlist();
    expect(list).toHaveLength(1);
    expect(list[0].label).toBe("Petrobras");
  });

  it("remove um ativo", async () => {
    await addToWatchlist({ symbol: "PETR4" });
    expect(await removeFromWatchlist("PETR4")).toBe(true);
    expect(await removeFromWatchlist("PETR4")).toBe(false);
    expect(await listWatchlist()).toEqual([]);
  });
});

describe("/api/watchlist", () => {
  it("POST cria e GET lista", async () => {
    const res = await POST(
      new Request("http://x/api/watchlist", {
        method: "POST",
        body: JSON.stringify({ symbol: "itub4", label: "Itaú" }),
      }),
    );
    expect(res.status).toBe(201);
    const list = await (await GET()).json();
    expect(list).toEqual([{ symbol: "ITUB4.SA", label: "Itaú", position: 0 }]);
  });

  it("POST com ticker inválido responde 400", async () => {
    const res = await POST(
      new Request("http://x/api/watchlist", { method: "POST", body: JSON.stringify({ symbol: "x y" }) }),
    );
    expect(res.status).toBe(400);
  });

  it("DELETE remove e responde 404 quando não existe", async () => {
    await addToWatchlist({ symbol: "BBAS3" });
    const ok = await DELETE(new Request("http://x/api/watchlist?symbol=BBAS3", { method: "DELETE" }));
    expect(ok.status).toBe(204);
    const nf = await DELETE(new Request("http://x/api/watchlist?symbol=BBAS3", { method: "DELETE" }));
    expect(nf.status).toBe(404);
  });
});
