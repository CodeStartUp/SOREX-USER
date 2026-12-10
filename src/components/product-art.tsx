import type { Product } from "@/lib/types";
import { specChips } from "@/lib/specs";
import { categoryIcon } from "./category-icon";

/**
 * Blueprint tile shown in place of a photo. Reads as a technical drawing
 * sheet: grid, corner ticks, category glyph and real spec chips.
 */
export function ProductArt({ product, dense = false }: { product: Product; dense?: boolean }) {
  const Icon = categoryIcon(product.categoryId);
  const chips = specChips(product, dense ? 2 : 3);

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#eef1f7] p-3">
      <div className="blueprint-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-navy/[0.07]"
        aria-hidden
      />

      <span className="tick tick-tl" aria-hidden />
      <span className="tick tick-tr" aria-hidden />
      <span className="tick tick-bl" aria-hidden />
      <span className="tick tick-br" aria-hidden />

      <div className="relative flex items-start justify-between gap-2">
        <p className="font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-navy/45">
          SOREX / {product.categoryName || "Catalogue"}
        </p>
        <span className="mt-1 h-1.5 w-1.5 rounded-full bg-accent/70" aria-hidden />
      </div>

      <div className="relative flex flex-1 items-center justify-center py-2">
        <div className="relative grid h-14 w-14 place-items-center rounded-tile border border-navy/15 bg-white/85 text-navy shadow-tile">
          <Icon className="h-6 w-6" strokeWidth={1.5} />
          <span className="absolute -left-px top-1/2 h-2 w-px -translate-y-1/2 bg-navy/25" aria-hidden />
          <span className="absolute -right-px top-1/2 h-2 w-px -translate-y-1/2 bg-navy/25" aria-hidden />
        </div>
      </div>

      <div className="relative flex flex-wrap items-center gap-1">
        {chips.length > 0 ? (
          chips.map((chip) => (
            <span
              key={chip}
              className="rounded-sm border border-navy/12 bg-white/80 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-navy/70 tabular-nums"
            >
              {chip}
            </span>
          ))
        ) : (
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-navy/40">Spec sheet pending</span>
        )}
      </div>
    </div>
  );
}
