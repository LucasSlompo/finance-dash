import type { ReactNode } from "react";

type Props = {
  code: string;
  title: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
};

/** Painel no estilo terminal: barra de título com código de função + conteúdo com rolagem própria. */
export function Panel({ code, title, right, children, className = "", bodyClassName = "" }: Props) {
  return (
    <section className={`flex min-h-0 flex-1 flex-col border border-line bg-panel ${className}`}>
      <header className="flex h-6 shrink-0 items-center gap-2 border-b border-line bg-[#141414] px-2 text-[11px] uppercase tracking-wider">
        <span className="bg-amber px-1 font-bold text-black">{code}</span>
        <h2 className="truncate font-semibold text-amber">{title}</h2>
        <div className="ml-auto flex shrink-0 items-center gap-2 text-dim normal-case tracking-normal">
          {right}
        </div>
      </header>
      <div className={`thin-scroll min-h-0 flex-1 overflow-auto ${bodyClassName}`}>{children}</div>
    </section>
  );
}

export function SourceStatus({
  updatedAt,
  stale,
  error,
}: {
  updatedAt: string | null;
  stale: boolean;
  error: string | null;
}) {
  const color = error ? "bg-down" : stale ? "bg-amber" : "bg-up";
  const label = error ? `erro: ${error}` : stale ? "atualizando…" : "ao vivo";
  const time = updatedAt
    ? new Date(updatedAt).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : "—";
  return (
    <span className="flex items-center gap-1 text-[10px]" title={label}>
      <span aria-hidden className={`inline-block h-1.5 w-1.5 rounded-full ${color}`} />
      <span>{time}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
