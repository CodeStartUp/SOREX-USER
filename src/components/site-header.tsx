"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ClipboardList,
  PhoneCall,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { MAX_ITEMS, useEnquiry } from "./enquiry-provider";
import { categoryIcon } from "./category-icon";
import type { Category } from "@/lib/types";

export function SiteHeader({
  categories,
  supplierCount,
}: {
  categories: Category[];
  supplierCount: number;
}) {
  const { count } = useEnquiry();
  const pathname = usePathname();
  const [catsOpen, setCatsOpen] = useState(false);

  const onEnquiry = pathname?.startsWith("/enquiry") ?? false;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      {/* utility strip */}
      <div className="hidden bg-ink text-white lg:block">
        <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between gap-6 px-4 text-[12px]">
          <p className="flex items-center gap-2 text-white/75">
            <Truck className="h-3.5 w-3.5" strokeWidth={1.75} />
            Industrial products from verified Indian manufacturers
          </p>
          <nav className="flex items-center gap-6" aria-label="Utility">
            <Link href="/#process" className="text-white/75 transition hover:text-white">
              How sourcing works
            </Link>
            <Link href="/#suppliers" className="text-white/75 transition hover:text-white">
              {supplierCount > 0 ? `${supplierCount} suppliers` : "Suppliers"}
            </Link>
            <Link href="/enquiry" className="flex items-center gap-1.5 text-white/75 transition hover:text-white">
              <ClipboardList className="h-3.5 w-3.5" strokeWidth={1.75} />
              Your enquiry
            </Link>
            <Link href="/#process" className="flex items-center gap-1.5 text-white/75 transition hover:text-white">
              <PhoneCall className="h-3.5 w-3.5" strokeWidth={1.75} />
              Talk to sourcing
            </Link>
          </nav>
        </div>
      </div>

      {/* main bar */}
      <div className="mx-auto flex max-w-[1280px] items-center gap-2 px-3 py-2 sm:gap-6 sm:px-4 sm:py-3">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label="SOREX home">
          <Image src="/sorex-logo.png" alt="" width={112} height={90} priority className="h-7 w-auto sm:h-10" />
          <span className="font-display text-[20px] leading-none tracking-[-0.02em] text-ink min-[380px]:text-[24px] sm:text-[30px]">
            SOREX
          </span>
        </Link>

        {/* search with category select */}
        <form
          action="/products"
          className="ml-auto hidden h-11 min-w-0 flex-1 items-stretch overflow-hidden rounded-control border border-line-strong bg-surface md:flex lg:max-w-[720px]"
        >
          <label className="sr-only" htmlFor="header-category">
            Search category
          </label>
          <div className="relative hidden shrink-0 items-center lg:flex">
            <select
              id="header-category"
              name="category"
              defaultValue=""
              className="h-full appearance-none bg-panel py-0 pl-4 pr-9 text-sm font-medium text-ink outline-none"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 h-4 w-4 text-faint"
              strokeWidth={1.75}
            />
            <span className="h-6 w-px bg-line-strong" aria-hidden />
          </div>

          <div className="relative flex min-w-0 flex-1 items-center bg-surface pl-4">
            <Search className="pointer-events-none h-4.5 w-4.5 shrink-0 text-faint" strokeWidth={1.75} />
            <input
              type="search"
              name="q"
              placeholder="Search pumps, valves, motors, bearings…"
              className="h-full w-full min-w-0 bg-transparent pl-2.5 pr-3 text-sm text-ink outline-none placeholder:text-faint"
              aria-label="Search products"
            />
          </div>

          <button
            type="submit"
            className="flex shrink-0 items-center gap-2 bg-accent px-5 text-sm font-bold text-white transition hover:bg-accent-dark"
          >
            <Search className="h-4 w-4" strokeWidth={2} />
            <span className="hidden lg:inline">Search</span>
          </button>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0 sm:gap-2">
          <Link
            href="/products"
            aria-label="Search products"
            className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-panel md:hidden"
          >
            <Search className="h-5 w-5" strokeWidth={1.75} />
          </Link>
          <Link
            href="/enquiry"
            aria-label={`Enquiry list, ${count} items`}
            aria-current={onEnquiry ? "page" : undefined}
            className={`relative flex h-10 items-center gap-2 rounded-control px-2 transition hover:bg-panel sm:px-3 ${
              onEnquiry ? "text-accent" : "text-ink"
            }`}
          >
            <span className="relative">
              <ShoppingBag className="h-5.5 w-5.5" strokeWidth={1.75} />
              {count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-white tabular-nums">
                  {count}
                </span>
              )}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-[10px] uppercase tracking-[0.14em] text-faint">Shortlist</span>
              <span className="block text-[13px] font-semibold">{count > 0 ? `${count} items` : "Empty"}</span>
            </span>
          </Link>
        </div>
      </div>

      {/* mobile search */}
      <form action="/products" className="px-3 pb-2 sm:px-4 md:hidden">
        <div className="flex h-10 items-stretch overflow-hidden rounded-control border border-line-strong bg-surface">
          <label className="sr-only" htmlFor="header-category-mobile">
            Search category
          </label>
          <select
            id="header-category-mobile"
            name="category"
            defaultValue=""
            className="h-full max-w-[38%] shrink-0 appearance-none border-r border-line-strong bg-panel px-3 text-xs font-medium text-ink outline-none"
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="flex min-w-0 flex-1 items-center pl-3">
            <Search className="pointer-events-none h-4 w-4 shrink-0 text-faint" strokeWidth={1.75} />
            <input
              type="search"
              name="q"
              placeholder="Search products…"
              className="h-full w-full min-w-0 bg-transparent pl-2 pr-2 text-base text-ink outline-none placeholder:text-faint sm:text-sm"
              aria-label="Search products"
            />
          </div>
          <button type="submit" aria-label="Search" className="grid w-11 shrink-0 place-items-center bg-accent text-white">
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </form>

      {/* category strip */}
      {categories.length > 0 && (
        <nav className="border-t border-line" aria-label="Product categories">
          <div className="mx-auto flex max-w-[1280px] items-center gap-1 px-2 py-1 sm:px-4">
            <button
              type="button"
              onClick={() => setCatsOpen((v) => !v)}
              aria-expanded={catsOpen}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-[13px] font-bold text-ink transition hover:bg-panel"
            >
              <span className="grid h-5 w-5 place-items-center gap-[3px]">
                <span className="block h-[2px] w-3.5 rounded bg-ink" />
                <span className="block h-[2px] w-3.5 rounded bg-ink" />
                <span className="block h-[2px] w-3.5 rounded bg-ink" />
              </span>
              <span className="hidden sm:inline">All</span>
              <ChevronDown className={`h-3.5 w-3.5 text-faint transition ${catsOpen ? "rotate-180" : ""}`} />
            </button>

            <span className="hidden h-5 w-px shrink-0 bg-line-strong sm:block" aria-hidden />

            <ul
              className={`no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto ${
                catsOpen ? "flex-wrap" : ""
              }`}
            >
              {categories.map((c) => {
                const Icon = categoryIcon(c.slug);
                return (
                  <li key={c.id} className="shrink-0">
                    <Link
                      href={`/products?category=${encodeURIComponent(c.slug)}`}
                      className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-control px-2.5 text-[13px] text-ink/85 transition hover:bg-panel hover:text-ink`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-faint" strokeWidth={1.6} />
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <Link
              href="/categories"
              aria-label="All categories"
              className="ml-1 flex h-9 shrink-0 items-center gap-1 rounded-control px-2 text-[13px] font-semibold text-ink transition hover:bg-panel sm:px-2.5"
            >
              <span className="sm:hidden">Categories</span>
              <span className="hidden sm:inline">All categories</span>
            </Link>

            <Link
              href="/products"
              aria-label="All products"
              className="ml-1 hidden h-9 shrink-0 items-center gap-1 rounded-control px-2.5 text-[13px] font-semibold text-accent transition hover:bg-accent/5 sm:flex"
            >
              All products
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>
        </nav>
      )}

      {count >= MAX_ITEMS && (
        <p className="bg-panel px-4 py-2 text-center text-xs text-ink/70">
          Enquiry list is full ({MAX_ITEMS} items). Remove an item to add more.
        </p>
      )}
    </header>
  );
}
