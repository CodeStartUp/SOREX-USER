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

type AddInput = {
  productId: string;
  slug: string;
  qty?: number;
  variants?: Record<string, string>;
};

type EnquiryContextValue = {
  items: StoredItem[];
  ready: boolean;
  count: number;
  add: (item: AddInput) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  setNote: (key: string, note: string) => void;
  clear: () => void;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

/**
 * A shortlist line is identified by the product *and* the chosen options, so a
 * 1.5 Sqmm wire and a 2.5 Sqmm wire sit as two separate lines with their own
 * quantities. Options are sorted so key order never splits an identical pick.
 */
export function lineKey(productId: string, variants?: Record<string, string>): string {
  const entries = variants
    ? Object.entries(variants)
        .filter(([, value]) => value && String(value).trim())
        .sort(([a], [b]) => a.localeCompare(b))
    : [];
  if (entries.length === 0) return productId;
  return `${productId}|${entries.map(([name, value]) => `${name}=${value}`).join("&")}`;
}

function normalise(raw: unknown): StoredItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry): StoredItem | null => {
      const item = entry as Partial<StoredItem> & { productId?: string; slug?: string };
      const productId = String(item.productId ?? "");
      if (!productId) return null;
      const variants =
        item.variants && typeof item.variants === "object" ? (item.variants as Record<string, string>) : undefined;
      return {
        key: String(item.key ?? lineKey(productId, variants)),
        productId,
        slug: String(item.slug ?? productId),
        qty: Math.max(1, Math.min(9999, Number(item.qty) || 1)),
        note: item.note ? String(item.note) : undefined,
        variants,
      } satisfies StoredItem;
    })
    .filter((value): value is StoredItem => value !== null)
    .slice(0, MAX_ITEMS);
}

function read(): StoredItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { v?: number; items?: unknown };
    return normalise(parsed.items);
  } catch {
    return [];
  }
}

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<StoredItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Merge rather than overwrite: a fast "Add" can land before hydration
    // finishes, and that click must not be thrown away.
    setItems((prev) => (prev.length > 0 ? prev : read()));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 2, items }));
  }, [items, ready]);

  const add = useCallback(({ productId, slug, qty = 1, variants }: AddInput) => {
    const key = lineKey(productId, variants);
    const cleanVariants =
      variants && Object.keys(variants).length
        ? Object.fromEntries(Object.entries(variants).filter(([, v]) => v && String(v).trim()))
        : undefined;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(9999, i.qty + qty) } : i));
      }
      if (prev.length >= MAX_ITEMS) return prev;
      return [
        ...prev,
        {
          key,
          productId,
          slug,
          qty,
          variants: cleanVariants,
        },
      ];
    });
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(9999, qty)) } : i))
    );
  }, []);

  const setNote = useCallback((key: string, note: string) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, note } : i)));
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
