"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, Sparkles } from "lucide-react";
import { useEnquiry } from "./enquiry-provider";
import { getRecentlyViewed, pruneRecentlyViewed, type RecentItem } from "@/lib/recently-viewed";
import { AddToEnquiry } from "./add-to-enquiry";
import { ProductImage } from "./product-image";
import { priceLabel } from "@/lib/format";
import type { Product } from "@/lib/types";

type Lite = Pick<
  Product,
  | "id"
  | "slug"
  | "name"
  | "companyId"
  | "companyName"
  | "categoryId"
  | "categoryName"
  | "images"
  | "priceMinMinor"
  | "priceMaxMinor"
  | "priceOnRequest"
  | "unit"
  | "keywords"
>;

function toProduct(item: RecentItem): Product {
  return {
    id: item.productId,
    slug: item.slug,
    name: item.name,
    companyId: "",
    companyName: item.companyName,
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    description: "",
    keywords: [],
    priceMinMinor: item.priceMinMinor,
    priceMaxMinor: item.priceMaxMinor,
    priceOnRequest: item.priceOnRequest,
    unit: item.unit,
    images: item.image ? [item.image] : [],
    status: "published",
  };
}

export function RecentlyViewedRail({
  excludeId,
  availableIds,
}: {
  excludeId?: string;
  availableIds?: string[];
}) {
  const [items, setItems] = useState<RecentItem[]>([]);
  const idsKey = (availableIds ?? []).join(",");

  useEffect(() => {
    const live = pruneRecentlyViewed(availableIds ?? []).filter((i) => i.productId !== excludeId).slice(0, 4);
    setItems(live);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [excludeId, idsKey]);

  if (items.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-faint">
            <Clock3 className="h-3.5 w-3.5" /> Based on what you viewed
          </p>
          <h2 className="mt-2 font-display text-[28px] uppercase leading-[1.05] tracking-[-0.01em] text-ink sm:text-[34px]">
            Recently viewed
          </h2>
        </div>
        <Link href="/products" className="hidden items-center gap-1 text-sm font-semibold text-accent transition hover:text-accent-dark sm:inline-flex">
          Browse all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-5">
        {items.map((item) => {
          const p = toProduct(item);
          return (
            <article key={item.productId} className="group flex flex-col">
              <Link href={`/products/${item.slug}`} className="relative block aspect-square overflow-hidden rounded-tile bg-tile">
                <ProductImage
                  product={p}
                  src={item.image}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="flex flex-1 flex-col pt-4">
                <h3 className="line-clamp-2 text-[18px] font-bold leading-[24px] text-ink sm:text-[20px] sm:leading-[27px]">
                  <Link href={`/products/${item.slug}`} className="transition hover:text-accent">{item.name}</Link>
                </h3>
                <p className="mt-1 truncate text-sm leading-[19px] text-muted">{item.companyName} · {item.categoryName}</p>
                <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                  <div className="min-w-0">
                    <p className="truncate text-[20px] font-bold leading-[32px] text-accent tabular-nums sm:text-[24px]">{priceLabel(p)}</p>
                    <p className="text-xs text-faint">per {item.unit || "piece"}</p>
                  </div>
                  <AddToEnquiry productId={item.productId} slug={item.slug} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function RecommendedForYou({ catalogue }: { catalogue: Lite[] }) {
  const { items: shortlist } = useEnquiry();
  const [recent, setRecent] = useState<RecentItem[]>([]);

  useEffect(() => {
    setRecent(getRecentlyViewed());
  }, []);

  const picks = useMemo(() => {
    if (recent.length === 0 && shortlist.length === 0) return [];

    const catWeight = new Map<string, number>();
    const companyWeight = new Map<string, number>();
    const seen = new Set<string>();

    for (const s of shortlist) seen.add(s.productId);
    recent.forEach((r, i) => {
      seen.add(r.productId);
      const w = Math.max(1, 4 - i); // newest viewed matters more
      catWeight.set(r.categoryId, (catWeight.get(r.categoryId) ?? 0) + w * 3);
      if (r.companyName) companyWeight.set(r.companyName, (companyWeight.get(r.companyName) ?? 0) + w);
    });

    // boost categories already in shortlist (clear intent)
    for (const s of shortlist) {
      const match = catalogue.find((p) => p.id === s.productId);
      if (match) {
        catWeight.set(match.categoryId, (catWeight.get(match.categoryId) ?? 0) + 4);
        companyWeight.set(match.companyName, (companyWeight.get(match.companyName) ?? 0) + 2);
      }
    }

    const scored = catalogue
      .filter((p) => !seen.has(p.id))
      .map((p) => {
        let score = 0;
        score += catWeight.get(p.categoryId) ?? 0;
        score += companyWeight.get(p.companyName) ?? 0;
        // small keyword overlap with recently viewed names/categories
        const hay = `${p.name} ${p.categoryName} ${(p.keywords ?? []).join(" ")}`.toLowerCase();
        for (const r of recent.slice(0, 3)) {
          for (const token of r.name.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 3)) {
            if (hay.includes(token)) score += 0.5;
          }
        }
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name))
      .slice(0, 4);

    return scored.map((x) => x.p);
  }, [catalogue, recent, shortlist]);

  if (picks.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-faint">
            <Sparkles className="h-3.5 w-3.5" /> Based on your interest
          </p>
          <h2 className="mt-2 section-title">Picked for you</h2>
          <p className="mt-2 max-w-[560px] text-sm leading-[22px] text-muted sm:text-base">
            Similar to products you viewed and shortlisted.
          </p>
        </div>
        <Link href="/products" className="hidden h-[52px] w-[180px] items-center justify-center rounded-control border border-line-strong text-base font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white sm:inline-flex">
          View all
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-5">
        {picks.map((p) => (
          <article key={p.id} className="group flex flex-col">
            <Link href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-tile bg-tile">
              <ProductImage
                product={p as Product}
                src={p.images?.[0]}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </Link>
            <div className="flex flex-1 flex-col pt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-faint">{p.categoryName}</p>
              <h3 className="mt-1 line-clamp-2 text-[18px] font-bold leading-[24px] text-ink sm:text-[20px] sm:leading-[27px]">
                <Link href={`/products/${p.slug}`} className="transition hover:text-accent">{p.name}</Link>
              </h3>
              <p className="mt-1 truncate text-sm leading-[19px] text-muted">{p.companyName}</p>
              <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                <div className="min-w-0">
                  <p className="truncate text-[20px] font-bold leading-[32px] text-accent tabular-nums sm:text-[24px]">{priceLabel(p as Product)}</p>
                  <p className="text-xs text-faint">per {p.unit || "piece"}</p>
                </div>
                <AddToEnquiry productId={p.id} slug={p.slug} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
