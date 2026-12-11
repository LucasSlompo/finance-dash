const nf = new Map<string, Intl.NumberFormat>();

function formatter(digits: number) {
  const k = String(digits);
  if (!nf.has(k)) {
    nf.set(
      k,
      new Intl.NumberFormat("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    );
  }
  return nf.get(k)!;
}

const DASH = "—";

export function fmtNum(v: number | null | undefined, digits = 2): string {
  if (v == null || !Number.isFinite(v)) return DASH;
  return formatter(digits).format(v);
}

export function fmtSigned(v: number | null | undefined, digits = 2): string {
  if (v == null || !Number.isFinite(v)) return DASH;
  const s = formatter(digits).format(Math.abs(v));
  if (Number(s.replace(/\./g, "").replace(",", ".")) === 0) return s;
  return (v > 0 ? "+" : "-") + s;
}

export function fmtPct(v: number | null | undefined, digits = 2): string {
  const s = fmtSigned(v, digits);
  return s === DASH ? s : `${s}%`;
}

/** Variação de taxa (em pontos percentuais) expressa em pontos-base. */
export function fmtBps(deltaPp: number | null | undefined): string {
  const s = fmtSigned(deltaPp == null ? null : deltaPp * 100, 1);
  return s === DASH ? s : `${s}bp`;
}

export function fmtTime(iso: string | null | undefined, seconds = false): string {
  if (!iso) return DASH;
  return new Date(iso).toLocaleTimeString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds ? { second: "2-digit" } : {}),
  });
}

export function fmtRelative(iso: string, now: number = Date.now()): string {
  const diff = Math.max(0, now - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "agora";
  if (diff < 3600) return `${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h`;
  return `${Math.floor(diff / 86400)} d`;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function maturityLabel(isoDate: string): string {
  const [y, m] = isoDate.split("-");
  return `${MONTHS[Number(m) - 1]}/${y.slice(2)}`;
}

/** Datas de referência de séries macro: "2026-10-01" -> "out/26"; "2026-Q3" -> "3T26". */
export function refDateLabel(ref: string | null): string {
  if (!ref) return DASH;
  const q = ref.match(/^(\d{4})-Q(\d)$/);
  if (q) return `${q[2]}T${q[1].slice(2)}`;
  const [y, m, d] = ref.split("-");
  if (d && d !== "01") return `${d}/${m}`;
  return maturityLabel(`${y}-${m}-01`);
}
