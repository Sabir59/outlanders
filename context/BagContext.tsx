"use client";

import { createContext, use, useCallback, useMemo, useSyncExternalStore } from "react";

/** One bag line: a product in a chosen colour and size. Prices are in whole rupees. */
export type BagLine = {
  slug: string;
  name: string;
  category: string;
  colour?: string;
  size?: string;
  unitPrice: number;
  quantity: number;
};

type BagValue = {
  lines: BagLine[];
  count: number;
  add: (line: BagLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "outlanders.bag.v1";
const EMPTY: BagLine[] = [];
const MAX_QUANTITY = 99;

export const bagLineKey = (line: Pick<BagLine, "slug" | "colour" | "size">) => [line.slug, line.colour ?? "", line.size ?? ""].join("|");

// A tiny external store over localStorage, so every tab and component sees the same bag without hydration flicker.
let cachedRaw: string | null = null;
let cachedLines: BagLine[] = EMPTY;
const listeners = new Set<() => void>();

function read(): BagLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedLines;
  }
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cachedLines = Array.isArray(parsed) ? (parsed as BagLine[]).filter((line) => line && typeof line.slug === "string" && line.quantity > 0) : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function write(lines: BagLine[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Storage full or blocked (private mode): the bag still works for this page view.
    cachedRaw = JSON.stringify(lines);
    cachedLines = lines;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === STORAGE_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const BagContext = createContext<BagValue | null>(null);

export function BagProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);

  const add = useCallback((line: BagLine) => {
    const current = read();
    const key = bagLineKey(line);
    const existing = current.find((item) => bagLineKey(item) === key);
    write(
      existing
        ? current.map((item) => (item === existing ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + line.quantity) } : item))
        : [...current, line],
    );
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    write(read().map((item) => (bagLineKey(item) === key ? { ...item, quantity: Math.max(1, Math.min(MAX_QUANTITY, quantity)) } : item)));
  }, []);

  const remove = useCallback((key: string) => write(read().filter((item) => bagLineKey(item) !== key)), []);
  const clear = useCallback(() => write([]), []);

  const value = useMemo(
    () => ({ lines, count: lines.reduce((total, line) => total + line.quantity, 0), add, setQuantity, remove, clear }),
    [lines, add, setQuantity, remove, clear],
  );

  return <BagContext value={value}>{children}</BagContext>;
}

export function useBag() {
  const value = use(BagContext);
  if (!value) throw new Error("useBag must be used inside BagProvider");
  return value;
}
