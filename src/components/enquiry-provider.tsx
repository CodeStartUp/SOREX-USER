"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { StoredItem } from "@/lib/types";

const STORAGE_KEY = "sorex.enquiry.v1";
export const MAX_ITEMS = 20;

type EnquiryContextValue = {
  items: StoredItem[];
  ready: boolean;
  count: number;
  add: (item: { productId: string; slug: string; qty?: number }) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  setNote: (productId: string, note: string) => void;
  clear: () => void;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

function read(): StoredItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { v?: number; items?: StoredItem[] };
    return Array.isArray(parsed.items) ? parsed.items.slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<StoredItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, items }));
  }, [items, ready]);

  const add = useCallback(({ productId, slug, qty = 1 }: { productId: string; slug: string; qty?: number }) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i));
      }
      if (prev.length >= MAX_ITEMS) return prev;
      return [...prev, { productId, slug, qty }];
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, Math.min(9999, qty)) } : i))
    );
  }, []);

  const setNote = useCallback((productId: string, note: string) => {
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, note } : i)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<EnquiryContextValue>(
    () => ({ items, ready, count: items.length, add, remove, setQty, setNote, clear }),
    [items, ready, add, remove, setQty, setNote, clear]
  );

  return <EnquiryContext.Provider value={value}>{children}</EnquiryContext.Provider>;
}

export function useEnquiry(): EnquiryContextValue {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside EnquiryProvider");
  return ctx;
}
