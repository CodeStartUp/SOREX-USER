"use client";

import Link from "next/link";
import type { Company } from "@/lib/types";
import { SupplierLogo } from "@/components/supplier-showcase";

function Row({ companies, duplicate }: { companies: Company[]; duplicate?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12" aria-hidden={duplicate || undefined}>
      {companies.map((company) => (
        <Link
          key={company.id}
          href={`/products?company=${company.id}`}
          tabIndex={duplicate ? -1 : undefined}
          className="flex shrink-0 items-center gap-3 text-white/95 transition hover:text-white"
        >
          <SupplierLogo company={company} size={38} />
          <span className="whitespace-nowrap font-display text-lg uppercase leading-none sm:text-xl">
            {company.name}
          </span>
        </Link>
      ))}
    </div>
  );
}

/**
 * Horizontal supplier strip. The track holds two identical rows and slides
 * right → left by exactly one row width, so the loop reads seamless. Pauses on
 * hover/focus, and stops entirely when the visitor asks for reduced motion.
 */
export function SupplierMarquee({ companies }: { companies: Company[] }) {
  if (companies.length === 0) return null;
  // Keep the track long enough to fill wide screens without gaps.
  const row = companies.length < 4 ? [...companies, ...companies] : companies;

  return (
    <div className="marquee no-scrollbar relative flex-1 overflow-hidden" role="group" aria-label="Suppliers on SOREX">
      <div className="marquee-track flex w-max">
        <Row companies={row} />
        <Row companies={row} duplicate />
      </div>
    </div>
  );
}
