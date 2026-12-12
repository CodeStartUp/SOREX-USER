"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { AddToEnquiry } from "./add-to-enquiry";

/**
 * Option chips (Size, Colour, …) plus the shortlist controls. The visible
 * price stays in the server-rendered block above; this panel only carries the
 * choice into the enquiry line so a supplier knows which spec to quote.
 */
export function ProductPurchase({ product }: { product: Product }) {
  const groups = useMemo(() => {
    const seen = new Set<string>();
    const out: { name: string; options: string[] }[] = [];

    for (const group of product.variantGroups ?? []) {
      const name = String(group?.name ?? "").trim();
      const options = Array.isArray(group?.options)
        ? group.options.map((o) => String(o).trim()).filter(Boolean)
        : [];
      if (!name || options.length === 0 || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      out.push({ name, options });
    }

    // Specification rows with comma-separated values are pickable too, so the
    // buyer can choose a size straight from the spec table and send it.
    for (const spec of product.specs ?? []) {
      const name = String(spec?.label ?? "").trim();
      const options = Array.isArray(spec?.options)
        ? spec.options.map((o) => String(o).trim()).filter(Boolean)
        : [];
      if (!name || options.length < 2 || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      out.push({ name, options });
    }

    return out;
  }, [product.variantGroups, product.specs]);

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const group of groups) init[group.name] = group.options[0];
    return init;
  });

  const chosen = groups.length
    ? Object.fromEntries(groups.map((g) => [g.name, selected[g.name] ?? g.options[0]]))
    : undefined;

  const summary = groups
    .map((g) => {
      const value = selected[g.name] ?? g.options[0];
      return value ? `${g.name}: ${value}` : "";
    })
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mt-5">
      {groups.length > 0 && (
        <div className="space-y-3">
          {groups.map((group) => (
            <div key={group.name}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{group.name}</p>
              <div className="mt-1.5 flex flex-wrap gap-2" role="radiogroup" aria-label={group.name}>
                {group.options.map((option) => {
                  const active = (selected[group.name] ?? group.options[0]) === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelected((prev) => ({ ...prev, [group.name]: option }))}
                      className={`min-h-9 rounded-control border px-3 text-sm font-medium transition ${
                        active
                          ? "border-accent bg-accent/5 text-accent ring-1 ring-accent/30"
                          : "border-line-strong text-ink hover:border-ink"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {summary && (
            <p className="text-xs text-muted">
              Selected: <span className="font-semibold text-navy">{summary}</span>
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <AddToEnquiry productId={product.id} slug={product.slug} size="lg" variants={chosen} />
        <Link
          href="/enquiry"
          className="inline-flex h-11 items-center justify-center rounded-control border border-line-strong text-sm font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
        >
          View enquiry list
        </Link>
      </div>
    </div>
  );
}
