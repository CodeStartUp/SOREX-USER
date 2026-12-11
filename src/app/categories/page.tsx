import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Boxes, PackageSearch } from "lucide-react";
import { getCategories, listProducts } from "@/lib/server-db";
import { categoryIcon } from "@/components/category-icon";
import { CategoryThumbs } from "@/components/category-thumbs";

export const revalidate = 120;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  title: "All categories",
  description:
    "Every product group on SOREX — pumps, valves, motors, bearings, pipes and fittings, electrical and more. Open a category to compare suppliers and send one enquiry.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const [categories, catalogue] = await Promise.all([
    getCategories(),
    listProducts({ limit: 500 }),
  ]);

  const byCategory = new Map<string, { count: number; sample: string[]; images: string[] }>();
  for (const product of catalogue) {
    const entry = byCategory.get(product.categoryId) ?? { count: 0, sample: [], images: [] };
    entry.count += 1;
    if (entry.sample.length < 3) entry.sample.push(product.name);
    if (entry.images.length < 3 && product.images?.[0]) entry.images.push(product.images[0]);
    byCategory.set(product.categoryId, entry);
  }

  const ranked = [...categories].sort(
    (a, b) => (byCategory.get(b.id)?.count ?? 0) - (byCategory.get(a.id)?.count ?? 0)
  );

  const listLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "SOREX categories",
    url: `${siteUrl}/categories`,
    hasPart: ranked.map((c) => ({
      "@type": "CollectionPage",
      name: c.name,
      url: `${siteUrl}/products?category=${c.slug}`,
    })),
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }} />

      <nav className="text-xs text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink">Categories</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[32px] uppercase leading-[1.05] tracking-[-0.01em] text-ink sm:text-[42px]">
            All categories
          </h1>
          <p className="mt-2 max-w-[560px] text-base text-muted">
            {ranked.length} product groups from verified suppliers. Pick a group to compare price
            ranges, then shortlist what you need.
          </p>
        </div>
        <p className="inline-flex items-center gap-2 rounded-control border border-line px-3 py-1.5 text-xs text-muted tabular-nums">
          <Boxes className="h-3.5 w-3.5" strokeWidth={1.75} />
          {catalogue.length} catalogue lines
        </p>
      </div>

      {ranked.length === 0 ? (
        <div className="mt-8 rounded-tile border border-dashed border-line bg-panel p-12 text-center">
          <PackageSearch className="mx-auto h-8 w-8 text-faint" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-semibold text-ink">No categories yet</p>
          <p className="mt-1 text-sm text-muted">Publish categories from the admin panel to fill this page.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {ranked.map((c) => {
            const Icon = categoryIcon(c.id);
            const entry = byCategory.get(c.id);
            const count = entry?.count ?? 0;
            return (
              <Link
                key={c.id}
                href={`/products?category=${encodeURIComponent(c.slug)}`}
                className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-tile border border-line bg-surface p-5 transition hover:border-ink hover:bg-panel lg:min-h-[220px] lg:p-6"
              >
                <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />
                <div className="relative flex items-start justify-between gap-2">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                    <Icon className="h-5.5 w-5.5" strokeWidth={1.5} />
                  </span>
                  <CategoryThumbs categoryId={c.id} images={entry?.images ?? []} size={40} max={2} />
                  <span className="shrink-0 rounded-control bg-panel px-2.5 py-1 text-[11px] font-semibold text-muted tabular-nums">
                    {count} {count === 1 ? "product" : "products"}
                  </span>
                </div>

                <div className="relative mt-6">
                  <h2 className="font-sans text-[22px] font-bold leading-[28px] text-ink lg:text-[26px] lg:leading-[32px]">
                    {c.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-1 text-sm text-muted">
                    {entry && entry.sample.length > 0
                      ? entry.sample.join(" · ")
                      : "Open the category to see current lines"}
                  </p>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    Browse
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" strokeWidth={2} />
                  </p>
                </div>
              </Link>
            );
          })}

          <Link
            href="/products"
            className="group flex min-h-[196px] flex-col justify-between rounded-tile bg-ink p-5 text-white transition hover:bg-navy-soft lg:min-h-[220px] lg:p-6"
          >
            <div className="flex items-start justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-full border border-white/20">
                <PackageSearch className="h-5.5 w-5.5" strokeWidth={1.5} />
              </span>
              <span className="rounded-control border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/70 tabular-nums">
                {catalogue.length} lines
              </span>
            </div>
            <div className="mt-6">
              <h2 className="font-sans text-[22px] font-bold leading-[28px] lg:text-[26px] lg:leading-[32px]">
                All products
              </h2>
              <p className="mt-1.5 text-sm text-white/60">Search the full catalogue in one list.</p>
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                Open catalogue
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" strokeWidth={2} />
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
