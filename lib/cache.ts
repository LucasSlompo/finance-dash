/**
 * Cache stale-while-revalidate em memória (padrão da stack para dado agregado/lento).
 * Devolve o valor em cache imediatamente; se expirou, dispara recálculo em background.
 * Se a revalidação falhar, mantém o último valor bom e expõe o erro.
 */
export type CacheResult<T> = {
  data: T;
  updatedAt: number;
  stale: boolean;
  error: string | null;
};

type Entry = {
  data: unknown;
  updatedAt: number;
  error: string | null;
  inflight: Promise<void> | null;
};

export function createSwrCache(now: () => number = Date.now) {
  const store = new Map<string, Entry>();

  function refresh<T>(key: string, entry: Entry, fetcher: () => Promise<T>) {
    if (entry.inflight) return entry.inflight;
    entry.inflight = Promise.resolve()
      .then(fetcher)
      .then((data) => {
        entry.data = data;
        entry.updatedAt = now();
        entry.error = null;
      })
      .catch((e: unknown) => {
        entry.error = e instanceof Error ? e.message : String(e);
      })
      .finally(() => {
        entry.inflight = null;
      });
    return entry.inflight;
  }

  return {
    async get<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<CacheResult<T>> {
      const entry = store.get(key);
      if (!entry) {
        const data = await fetcher();
        store.set(key, { data, updatedAt: now(), error: null, inflight: null });
        return { data, updatedAt: now(), stale: false, error: null };
      }
      const stale = now() - entry.updatedAt > ttlMs;
      if (stale) void refresh(key, entry, fetcher);
      return {
        data: entry.data as T,
        updatedAt: entry.updatedAt,
        stale,
        error: entry.error,
      };
    },
    async settled(key: string) {
      await store.get(key)?.inflight;
    },
    invalidate(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

const globalForCache = globalThis as unknown as { __swr?: ReturnType<typeof createSwrCache> };
export const cache = (globalForCache.__swr ??= createSwrCache());
