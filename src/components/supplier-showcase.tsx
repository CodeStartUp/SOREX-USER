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

/** Logo tile: renders the uploaded S3 logo, then falls back to initials. */
export function SupplierLogo({ company, size = 56 }: { company: Company; size?: number }) {
  const [broken, setBroken] = useState(false);
  const show = Boolean(company.logoUrl) && !broken;

  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white"
      style={{ width: size, height: size }}
    >
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={company.logoUrl}
          alt={company.name}
          className="h-full w-full object-contain p-1.5"
          loading="lazy"
          onError={() => setBroken(true)}
        />
      ) : (
        <span
          className="font-display uppercase leading-none text-navy/70"
          style={{ fontSize: Math.max(12, size * 0.3) }}
        >
          {initials(company.name)}
        </span>
      )}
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
    <aside className="hidden lg:block" aria-label="Verified suppliers">
      <div className="rounded-tile border border-line bg-panel p-5 shadow-tile">
        <div className="flex items-center justify-between">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-muted">
            Verified suppliers
          </p>
          <BadgeCheck className="h-4 w-4 text-accent" />
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {cards.map(({ company, items }) => (
            <div
              key={company.id}
              className="rounded-tile border border-line bg-white p-3 transition hover:border-line-strong"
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
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line text-muted transition hover:border-ink hover:text-ink"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {items.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {items.map((p) => (
                    <Link key={p.id} href={`/products/${p.slug}`} aria-label={p.name}>
                      <Thumb product={p} />
                    </Link>
                  ))}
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
