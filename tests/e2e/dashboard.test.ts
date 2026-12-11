import { BASE_URL, waitForWebServer } from "./helpers";

beforeAll(async () => {
  await waitForWebServer();
});

describe("painel (e2e)", () => {
  it("GET / renderiza o terminal", async () => {
    const res = await fetch(`${BASE_URL}/`);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("FINANCE");
    expect(html).toContain("Ibovespa");
  });

  it("rotas de dados respondem no formato { data, updatedAt, stale, error }", async () => {
    for (const route of ["market", "curves", "macro", "news"]) {
      const res = await fetch(`${BASE_URL}/api/${route}`);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body).toEqual(expect.objectContaining({ data: expect.anything(), stale: expect.any(Boolean) }));
    }
  });

  it("watchlist: adiciona e remove um ativo pela API", async () => {
    const add = await fetch(`${BASE_URL}/api/watchlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ symbol: "MGLU3" }),
    });
    expect(add.status).toBe(201);
    const list = await (await fetch(`${BASE_URL}/api/watchlist`)).json();
    expect(list.map((x: { symbol: string }) => x.symbol)).toContain("MGLU3.SA");
    const del = await fetch(`${BASE_URL}/api/watchlist?symbol=MGLU3`, { method: "DELETE" });
    expect(del.status).toBe(204);
  });
});
