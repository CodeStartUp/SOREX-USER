"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, ArrowUpRight } from "lucide-react";
import type { Company, Product } from "@/lib/types";
import { ProductArt } from "@/components/product-art";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Designed placeholder tile, used until a company logo lands in SOREX storage. */
function LogoPlaceholder({ name, size }: { name: string; size: number }) {
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-tile"
      style={{ width: size, height: size }}
      aria-label={`${name} logo placeholder`}
    >
      <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-80" aria-hidden />
      <span
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/70 via-transparent to-ink/[0.06]"
        aria-hidden
      />
      <span className="tick tick-tl" aria-hidden />
      <span className="tick tick-tr" aria-hidden />
      <span className="tick tick-bl" aria-hidden />
      <span className="tick tick-br" aria-hidden />
      <span
        className="relative font-display uppercase leading-none tracking-[0.02em] text-navy/65"
        style={{ fontSize: Math.max(11, size * 0.28) }}
      >
        {initials(name)}
      </span>
      <span
        className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono uppercase tracking-[0.16em] text-navy/35"
        style={{ fontSize: Math.max(5, size * 0.075) }}
      >
        SOREX
      </span>
      <span className="absolute right-1.5 top-1.5 h-1 w-1 rounded-full bg-accent/70" aria-hidden />
    </span>
  );
}

/** Logo tile: renders the uploaded S3 logo, then the designed placeholder. */
export function SupplierLogo({ company, size = 56 }: { company: Company; size?: number }) {
  const [broken, setBroken] = useState(false);
  const show = Boolean(company.logoUrl) && !broken;

  if (!show) return <LogoPlaceholder name={company.name} size={size} />;

  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={company.logoUrl}
        alt={company.name}
        className="h-full w-full object-contain p-1.5"
        loading="lazy"
        onError={() => setBroken(true)}
      />
    </span>
  );
}

function MediaPending({ company }: { company: Company }) {
  const [broken, setBroken] = useState(false);
  const cover = company.images?.[0];
  if (cover && !broken) {
    return (
      <span className="relative block aspect-[16/9] overflow-hidden rounded-lg border border-line bg-tile">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover}
          alt={`${company.name} facility`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setBroken(true)}
        />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-2 pb-1.5 pt-6">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/90">Company photos</span>
        </span>
      </span>
    );
  }

  return (
    <span className="relative block aspect-square overflow-hidden rounded-lg border border-dashed border-line bg-tile">
      <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-ink/[0.05]" aria-hidden />
      <span className="tick tick-tl" aria-hidden />
      <span className="tick tick-tr" aria-hidden />
      <span className="tick tick-bl" aria-hidden />
      <span className="tick tick-br" aria-hidden />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center">
        <span className="font-display uppercase leading-none text-navy/50" style={{ fontSize: 18 }}>
          {initials(company.name)}
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-navy/40">Photos pending</span>
      </span>
    </span>
  );
}

function Thumb({ product }: { product: Product }) {
  const [broken, setBroken] = useState(false);
  const url = product.images?.[0];
  const show = Boolean(url) && !broken;

  return (
    <span className="relative block aspect-square overflow-hidden rounded-lg border border-line bg-tile">
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setBroken(true)}
        />
      ) : (
        <ProductArt product={product} dense />
      )}
    </span>
  );
}

/**
 * Hero right rail: real suppliers from Firestore with their S3 logos and a
 * couple of their catalogue photos. Nothing is invented — empty companies
 * simply drop out.
 */
export function SupplierShowcase({
  companies,
  products,
}: {
  companies: Company[];
  products: Product[];
}) {
  const cards = companies
    .map((company) => ({
      company,
      items: products.filter((p) => p.companyId === company.id).slice(0, 2),
    }))
    .slice(0, 3);

  if (cards.length === 0) return null;

  return (
    <aside className="mt-9 lg:mt-0" aria-label="Verified suppliers">
      <div className="rounded-tile border border-line bg-panel p-4 shadow-tile sm:p-5">
        <div className="flex items-center justify-between">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-muted">
            Verified suppliers
          </p>
          <BadgeCheck className="h-4 w-4 text-accent" />
        </div>

        <div className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {cards.map(({ company, items }) => (
            <div
              key={company.id}
              className="w-[268px] shrink-0 snap-start rounded-tile border border-line bg-white p-3 transition hover:border-line-strong sm:w-[300px] lg:w-auto lg:shrink"
            >
              <div className="flex items-center gap-3">
                <SupplierLogo company={company} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-sans text-sm font-semibold leading-tight text-ink">
                    {company.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-muted">
                    {company.city ? `${company.city} · ` : ""}
                    {items.length > 0 ? `${items.length} live line${items.length > 1 ? "s" : ""}` : "Verified supplier"}
                  </p>
                </div>
                <Link
                  href={`/products?company=${company.id}`}
                  aria-label={`View products from ${company.name}`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line text-muted transition hover:border-ink hover:text-ink"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {items.length > 0 ? (
                <div className={`mt-3 grid gap-2 ${items.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                  {items.map((p) => (
                    <Link key={p.id} href={`/products/${p.slug}`} aria-label={p.name}>
                      <Thumb product={p} />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-3">
                  <MediaPending company={company} />
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted">
          <BadgeCheck className="h-3.5 w-3.5 text-accent" />
          Logos and photos served from SOREX object storage.
        </p>
      </div>
    </aside>
  );
}
