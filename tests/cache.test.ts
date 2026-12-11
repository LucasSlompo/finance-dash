import { createSwrCache } from "@/lib/cache";

describe("createSwrCache", () => {
  it("busca na primeira vez e serve do cache enquanto fresco", async () => {
    let now = 0;
    const cache = createSwrCache(() => now);
    const fetcher = jest.fn().mockResolvedValue(1);
    expect((await cache.get("k", 1000, fetcher)).data).toBe(1);
    now = 500;
    const r = await cache.get("k", 1000, fetcher);
    expect(r.stale).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("devolve valor antigo marcado stale e revalida em background", async () => {
    let now = 0;
    const cache = createSwrCache(() => now);
    let v = 1;
    const fetcher = jest.fn(async () => v);
    await cache.get("k", 1000, fetcher);
    now = 2000;
    v = 2;
    const r = await cache.get("k", 1000, fetcher);
    expect(r.data).toBe(1);
    expect(r.stale).toBe(true);
    await cache.settled("k");
    expect((await cache.get("k", 1000, fetcher)).data).toBe(2);
  });

  it("mantém o último valor bom quando a revalidação falha", async () => {
    let now = 0;
    const cache = createSwrCache(() => now);
    const fetcher = jest.fn().mockResolvedValueOnce(1).mockRejectedValueOnce(new Error("boom"));
    await cache.get("k", 1000, fetcher);
    now = 2000;
    await cache.get("k", 1000, fetcher);
    await cache.settled("k");
    const r = await cache.get("k", 1000, fetcher);
    expect(r.data).toBe(1);
    expect(r.error).toBe("boom");
  });

  it("propaga erro quando não há valor em cache", async () => {
    const cache = createSwrCache(() => 0);
    await expect(cache.get("k", 1000, () => Promise.reject(new Error("x")))).rejects.toThrow("x");
  });

  it("invalidate força nova busca na próxima leitura", async () => {
    const cache = createSwrCache(() => 0);
    const fetcher = jest.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(2);
    await cache.get("k", 1000, fetcher);
    cache.invalidate("k");
    expect((await cache.get("k", 1000, fetcher)).data).toBe(2);
  });
});
