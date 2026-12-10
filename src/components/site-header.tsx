"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ClipboardList } from "lucide-react";
import { useEnquiry } from "./enquiry-provider";
import { MAX_ITEMS } from "./enquiry-provider";

export function SiteHeader() {
  const { count } = useEnquiry();
  const pathname = usePathname();
  const onProducts = pathname?.startsWith("/products") ?? false;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="SOREX home">
          <Image
            src="/logo.jpg"
            alt="SOREX"
            width={38}
            height={38}
            className="h-9 w-9 rounded-md object-contain"
            priority
          />
          <span className="hidden sm:block">
            <span className="block text-lg font-extrabold leading-none tracking-[0.18em] text-navy">SOREX</span>
            <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              Industrial sourcing
            </span>
          </span>
        </Link>

        <form action="/products" className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            name="q"
            placeholder="Search pumps, valves, motors, bearings…"
            className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm outline-none transition focus:border-navy focus:bg-white"
            aria-label="Search products"
          />
        </form>

        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link
            href="/products"
            aria-current={onProducts ? "page" : undefined}
            className={`hidden rounded-md px-3 py-2 text-sm font-medium transition sm:block ${
              onProducts ? "text-navy" : "text-muted hover:text-navy"
            }`}
          >
            Products
            <span
              className={`mt-0.5 block h-px w-full origin-left bg-accent transition-transform ${
                onProducts ? "scale-x-100" : "scale-x-0"
              }`}
              aria-hidden
            />
          </Link>
          <Link
            href="/enquiry"
            className="relative flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white transition hover:bg-accent-dark"
          >
            <ClipboardList className="h-4 w-4" />
            <span className="hidden sm:inline">Enquiry</span>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-navy px-1 text-[11px] font-bold text-white ring-2 ring-white tabular-nums">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>

      <form action="/products" className="px-4 pb-3 md:hidden">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            name="q"
            placeholder="Search products…"
            className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm outline-none focus:border-navy focus:bg-white"
            aria-label="Search products"
          />
        </div>
      </form>
      {count >= MAX_ITEMS && (
        <p className="bg-amber-50 px-4 pb-2 text-center text-xs text-amber-700">
          Enquiry list is full ({MAX_ITEMS} items). Remove an item to add more.
        </p>
      )}
    </header>
  );
}
