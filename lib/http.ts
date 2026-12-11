const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

type Opts = { timeoutMs?: number; retries?: number; accept?: string };

async function request(url: string, { timeoutMs = 10000, retries = 2, accept }: Opts) {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA, ...(accept ? { Accept: accept } : {}) },
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} em ${new URL(url).host}`);
      return res;
    } catch (e) {
      lastErr = e;
      if (i < retries) await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

export async function getJson(url: string, opts: Opts = {}): Promise<unknown> {
  const res = await request(url, { accept: "application/json", ...opts });
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Resposta não-JSON de ${new URL(url).host}`);
  }
}

export async function getText(url: string, opts: Opts = {}): Promise<string> {
  return (await request(url, opts)).text();
}
