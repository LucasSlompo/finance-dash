type AuthConfig = { user: string | undefined; password: string | undefined };

/**
 * Proteção opcional por usuário/senha (HTTP Basic) para quando o painel fica num link público.
 * Sem DASHBOARD_PASSWORD configurada, o acesso é livre.
 */
export function isAuthorized(header: string | null, { user, password }: AuthConfig): boolean {
  if (!password) return true;
  if (!header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;
  return safeEqual(decoded.slice(0, sep), user || "admin") && safeEqual(decoded.slice(sep + 1), password);
}

/** Comparação em tempo constante (independe de onde as strings diferem). */
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}
