"use client";

import { useNow } from "@/hooks/use-now";
import { marketStatus } from "@/lib/analytics";

const ZONES = [
  { label: "SP", tz: "America/Sao_Paulo" },
  { label: "NY", tz: "America/New_York" },
  { label: "LON", tz: "Europe/London" },
  { label: "TYO", tz: "Asia/Tokyo" },
];

export function Clock() {
  const ms = useNow(1000);
  if (ms == null) return <div className="h-4" />;
  const now = new Date(ms);
  const status = marketStatus(now);
  return (
    <div className="flex items-center gap-3 text-[11px]">
      <span className={`flex items-center gap-1 ${status.open ? "text-up" : "text-amber"}`}>
        <span aria-hidden>{status.open ? "●" : "○"}</span>
        {status.label}
      </span>
      {ZONES.map((z) => (
        <span key={z.label} className="text-dim">
          {z.label}{" "}
          <span className={z.label === "SP" ? "font-bold text-ink" : "text-ink"}>
            {now.toLocaleTimeString("pt-BR", {
              timeZone: z.tz,
              hour: "2-digit",
              minute: "2-digit",
              ...(z.label === "SP" ? { second: "2-digit" } : {}),
            })}
          </span>
        </span>
      ))}
      <span className="text-dim">
        {now.toLocaleDateString("pt-BR", {
          timeZone: "America/Sao_Paulo",
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
        })}
      </span>
    </div>
  );
}
