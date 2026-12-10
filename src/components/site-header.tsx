"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, Search, ShoppingBag, X } from "lucide-react";
import { MAX_ITEMS, useEnquiry } from "./enquiry-provider";
import { useState } from "react";

const nav = [
  { href: "/products", label: "Products" },
  { href: "/#categories", label: "Categories" },
  { href: "/#suppliers", label: "Suppliers" },
  { href: "/#process", label: "How it works" },
];

export function SiteHeader() {
  const { count } = useEnquiry();
  const pathname = usePathname();
  const [notice, setNotice] = useState(true);
  const onProducts = pathname?.startsWith("/products") ?? false;
  const onEnquiry = pathname?.startsWith("/enquiry") ?? false;

  return (
    <header className="sticky top-0 z-40 bg-white">
      {notice && (
        <div className="relative bg-ink text-white">
          <div className="mx-auto flex h-[38px] max-w-[1240px] items-center justify-center gap-2 px-10 text-[13px] sm:text-sm">
            <p className="truncate">
              Verified Indian manufacturers · one enquiry reaches every supplier.
            </p>
            <Link href="/#process" className="hidden shrink-0 items-center gap-1 font-medium underline underline-offset-4 sm:inline-flex">
              How it works <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setNotice(false)}
            aria-label="Dismiss announcement"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/70 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-4 pb-3 pt-4 sm:gap-6 sm:pb-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="SOREX home">
          <Image src="/sorex-logo.png" alt="" width={112} height={90} priority className="h-8 w-auto sm:h-9" />
          <span className="font-display text-[26px] leading-none tracking-[-0.02em] text-ink sm:text-[32px]">
            SOREX
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {nav.map((item) => {
            const active = item.href === "/products" ? onProducts : false;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-base transition ${
                  active ? "font-medium text-ink" : "text-ink/80 hover:text-ink"
                }`}
              >
                {item.label}
                {active && <span className="absolute -bottom-0.5 left-0 h-px w-full bg-accent" aria-hidden />}
              </Link>
            );
          })}
        </nav>

        <form action="/products" className="relative ml-auto hidden h-12 w-full max-w-[577px] items-center rounded-control bg-panel pl-4 pr-4 md:flex">
          <Search className="pointer-events-none h-5 w-5 shrink-0 text-faint" strokeWidth={1.75} />
          <input
            type="search"
            name="q"
            placeholder="Search for products…"
            className="h-full w-full bg-transparent pl-3 pr-2 text-base text-ink outline-none placeholder:text-faint"
            aria-label="Search products"
          />
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-3 md:ml-0">
          <Link href="/products" aria-label="Search products" className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-panel md:hidden">
            <Search className="h-6 w-6" strokeWidth={1.75} />
          </Link>
          <Link
            href="/enquiry"
            aria-label={`Enquiry list, ${count} items`}
            aria-current={onEnquiry ? "page" : undefined}
            className={`relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-panel ${
              onEnquiry ? "text-accent" : "text-ink"
            }`}
          >
            <ShoppingBag className="h-6 w-6" strokeWidth={1.75} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-white tabular-nums">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      <form action="/products" className="px-4 pb-3 md:hidden">
        <div className="flex h-11 items-center rounded-control bg-panel px-4">
          <Search className="pointer-events-none h-4 w-4 shrink-0 text-faint" strokeWidth={1.75} />
          <input
            type="search"
            name="q"
            placeholder="Search products…"
            className="h-full w-full bg-transparent pl-2.5 pr-2 text-sm text-ink outline-none placeholder:text-faint"
            aria-label="Search products"
          />
        </div>
      </form>

      {count >= MAX_ITEMS && (
        <p className="bg-panel px-4 pb-2 text-center text-xs text-ink/70">
          Enquiry list is full ({MAX_ITEMS} items). Remove an item to add more.
        </p>
      )}
      <div className="h-px w-full bg-line" aria-hidden />
    </header>
  );
}
