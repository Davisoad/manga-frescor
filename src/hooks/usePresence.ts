"use client";

import { useEffect, useState } from "react";

/**
 * Mantém um valor renderizado por `exitMs` depois que ele vira null,
 * para que modais, drawer e avisos possam tocar a animação de saída.
 */
export function usePresence<T>(value: T | null, exitMs: number) {
  const [item, setItem] = useState<T | null>(value);
  if (value !== null && value !== item) setItem(value);

  useEffect(() => {
    if (value !== null || item === null) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setItem(null), reduced ? 0 : exitMs);
    return () => window.clearTimeout(timeout);
  }, [value, item, exitMs]);

  return { item: value ?? item, leaving: value === null && item !== null };
}
