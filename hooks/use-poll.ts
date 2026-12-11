"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Consulta periodicamente uma rota da API. Começa com o dado renderizado no servidor
 * e pausa enquanto a aba está oculta.
 */
export function usePoll<T>(url: string, intervalMs: number, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(false);
  const [lastFetch, setLastFetch] = useState<number>(() => Date.now());
  const urlRef = useRef(url);

  async function refresh() {
    setLoading(true);
    try {
      const res = await fetch(urlRef.current, { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
        setLastFetch(Date.now());
      }
    } catch {
      // mantém o último dado; próxima rodada tenta de novo
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (!timer) timer = setInterval(refresh, intervalMs);
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else {
        void refresh();
        start();
      }
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intervalMs]);

  return { data, loading, lastFetch, refresh };
}
