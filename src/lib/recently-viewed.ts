"use client";

export type RecentItem = {
  productId: string;
  slug: string;
  name: string;
  companyName: string;
  categoryId: string;
  categoryName: string;
  image?: string;
  priceMinMinor: number | null;
  priceMaxMinor: number | null;
  priceOnRequest: boolean;
  unit: string;
  viewedAt: number;
};

const KEY = "sorex.recent.v1";
const MAX = 12;

function read(): RecentItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { v?: number; items?: RecentItem[] };
    return Array.isArray(parsed.items) ? parsed.items.slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function write(items: RecentItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify({ v: 1, items: items.slice(0, MAX) }));
}

export function getRecentlyViewed(): RecentItem[] {
  return read().sort((a, b) => b.viewedAt - a.viewedAt);
}

export function recordRecentlyViewed(item: Omit<RecentItem, "viewedAt">) {
  if (typeof window === "undefined") return;
  const items = read().filter((i) => i.productId !== item.productId);
  items.unshift({ ...item, viewedAt: Date.now() });
  write(items);
}

/** Drop entries whose product no longer exists in the live catalogue. */
export function pruneRecentlyViewed(availableIds: Iterable<string>): RecentItem[] {
  if (typeof window === "undefined") return [];
  const live = new Set(availableIds);
  const items = read();
  const kept = items.filter((i) => live.has(i.productId));
  if (kept.length !== items.length) write(kept);
  return kept.sort((a, b) => b.viewedAt - a.viewedAt);
}
