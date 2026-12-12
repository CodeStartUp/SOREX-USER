import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/lib/types";
import { categoryIcon } from "./category-icon";
import { Rail } from "./rail";

/**
 * Horizontal category shelf. Tiles show the category glyph and the live number
 * of catalogue lines, so an empty category reads as empty instead of pretending.
 */
export function CategoryShelf({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Map<string, number>;
}) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-12 lg:pt-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="section-title">Shop by category</h2>
          <p className="mt-2 max-w-[560px] text-sm leading-[22px] text-muted">
            Product groups carried by suppliers on SOREX.
          </p>
        </div>
        <Link
          href="/categories"
          className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-accent transition hover:text-accent-dark sm:inline-flex"
        >
          All categories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Rail label="Categories" className="mt-6">
        {categories.map((category) => {
          const Icon = categoryIcon(category.id);
          const count = counts.get(category.id) ?? 0;
          return (
            <Link
              key={category.id}
              href={`/products?category=${encodeURIComponent(category.slug)}`}
              className="group flex w-[136px] shrink-0 snap-start flex-col items-center rounded-tile border border-line bg-white px-3 py-5 text-center transition hover:border-ink sm:w-[168px] sm:py-6"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-muted text-ink transition group-hover:bg-accent group-hover:text-white sm:h-14 sm:w-14">
                <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.5} aria-hidden />
              </span>
              <span className="mt-3 line-clamp-2 text-[13px] font-bold leading-[18px] text-ink sm:text-sm sm:leading-5">
                {category.name}
              </span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                {count} {count === 1 ? "line" : "lines"}
              </span>
            </Link>
          );
        })}
      </Rail>

      <Link
        href="/categories"
        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-accent transition hover:text-accent-dark sm:hidden"
      >
        All categories <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
