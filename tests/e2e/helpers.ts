export const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3100";

/** Espera o `next dev` responder (até ~30s). */
export async function waitForWebServer(path = "/api/watchlist", attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${BASE_URL}${path}`);
      if (res.status < 500) return;
    } catch {
      // servidor ainda subindo
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Servidor web não respondeu a tempo");
}
