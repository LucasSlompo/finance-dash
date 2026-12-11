"use client";

import { useSyncExternalStore } from "react";

/**
 * Horário atual (epoch ms) arredondado para `intervalMs`, atualizado periodicamente.
 * No servidor (e na hidratação) devolve null, evitando divergência entre servidor e cliente.
 */
export function useNow(intervalMs: number): number | null {
  return useSyncExternalStore(
    (onChange) => {
      const t = setInterval(onChange, Math.min(intervalMs, 1000));
      return () => clearInterval(t);
    },
    () => Math.floor(Date.now() / intervalMs) * intervalMs,
    () => null,
  );
}
