/**
 * Normaliza o código digitado pelo usuário para o formato do provedor de cotações.
 * Tickers da B3 (ex.: PETR4, BOVA11) ganham o sufixo ".SA"; demais (^BVSP, USDBRL=X, AAPL) passam direto.
 */
export function normalizeTicker(input: string): string {
  const s = input.trim().toUpperCase();
  if (!/^[A-Z0-9^.=\-]{1,20}$/.test(s)) throw new Error("Código inválido");
  if (/^[A-Z]{4}\d{1,2}[A-Z]?$/.test(s)) return `${s}.SA`;
  return s;
}

export function displayTicker(symbol: string): string {
  return symbol.replace(/\.SA$/, "");
}
