"use client";

import { useEffect, useRef, useState } from "react";
import { fmtPct, fmtSigned } from "@/lib/format";

/** Variação com cor + seta (nunca só cor). */
export function Change({
  value,
  kind = "pct",
  digits = 2,
  className = "",
}: {
  value: number | null | undefined;
  kind?: "pct" | "abs";
  digits?: number;
  className?: string;
}) {
  const color = value == null || value === 0 ? "text-dim" : value > 0 ? "text-up" : "text-down";
  const arrow = value == null || value === 0 ? "" : value > 0 ? "▲" : "▼";
  const text = kind === "pct" ? fmtPct(value, digits) : fmtSigned(value, digits);
  return (
    <span className={`${color} ${className}`}>
      {arrow && <span className="mr-0.5 text-[0.75em]">{arrow}</span>}
      {text}
    </span>
  );
}

/** Pisca verde/vermelho quando o valor muda entre atualizações. */
export function Flash({
  value,
  children,
  className = "",
}: {
  value: number;
  children: React.ReactNode;
  className?: string;
}) {
  const prev = useRef(value);
  const [cls, setCls] = useState("");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (value !== prev.current) {
      setCls(value > prev.current ? "flash-up" : "flash-down");
      setTick((t) => t + 1);
      prev.current = value;
    }
  }, [value]);
  return (
    <span key={tick} className={`${cls} ${className}`}>
      {children}
    </span>
  );
}
