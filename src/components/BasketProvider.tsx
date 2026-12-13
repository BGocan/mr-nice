"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface BasketLine {
  sku: string;
  quantity: number;
}

interface BasketContextValue {
  lines: BasketLine[];
  count: number;
  add: (sku: string) => void;
  setQuantity: (sku: string, quantity: number) => void;
  clear: () => void;
}

const BasketContext = createContext<BasketContextValue | null>(null);
const STORAGE_KEY = "mr-nice-basket";

export function BasketProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<BasketLine[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const persist = useCallback((next: BasketLine[]) => {
    setLines(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const value = useMemo<BasketContextValue>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      add: (sku) => {
        const existing = lines.find((l) => l.sku === sku);
        persist(existing ? lines.map((l) => (l.sku === sku ? { ...l, quantity: Math.min(l.quantity + 1, 5) } : l)) : [...lines, { sku, quantity: 1 }]);
      },
      setQuantity: (sku, quantity) =>
        persist(quantity <= 0 ? lines.filter((l) => l.sku !== sku) : lines.map((l) => (l.sku === sku ? { ...l, quantity: Math.min(quantity, 5) } : l))),
      clear: () => persist([]),
    }),
    [lines, persist],
  );

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket() {
  const ctx = useContext(BasketContext);
  if (!ctx) throw new Error("useBasket must be used inside BasketProvider");
  return ctx;
}
