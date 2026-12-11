import Link from "next/link";
import type { Metadata } from "next";
import { SlidersHorizontal } from "lucide-react";
import { getCategories, getCompanies, listProducts } from "@/lib/server-db";
import { ProductCard } from "@/components/product-card";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All products",
  description: "Browse all industrial products on SOREX. Filter by category and send a direct enquiry.",
  alternates: { canonical: "/products" },
};

const PAGE_SIZE = 12;

type SearchParams = Promise<{ q?: string; category?: string; company?: string; page?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const categorySlug = params.category || "";
  const companySlug = params.company || "";
  const page = Math.max(1, Number(params.page || "1") || 1);

  const [categories, companies] = await Promise.all([getCategories(), getCompanies()]);
  const activeCategory = categories.find((c) => c.slug === categorySlug);
  const activeCompany = companies.find((c) => c.slug === companySlug || c.id === companySlug);

  const products = await listProducts({
    categoryId: activeCategory?.id,
    companyId: activeCompany?.id,
    q: q || undefined,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });

  const buildHref = (overrides: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const next = { q, category: categorySlug, company: companySlug, page: String(page), ...overrides };
    if (next.q) sp.set("q", next.q);
    if (next.category) sp.set("category", next.category);
    if (next.company) sp.set("company", next.company);
    if (next.page && next.page !== "1") sp.set("page", next.page);
    const s = sp.toString();
    return s ? `/products?${s}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="text-xs text-muted">
        <Link href="/" className="hover:text-navy">Home</Link>
        <span className="mx-1.5">/</span>
        <span className="text-navy">Products</span>
        {activeCategory && (
          <>
            <span className="mx-1.5">/</span>
            <span className="text-navy">{activeCategory.name}</span>
          </>
        )}
        {activeCompany && (
          <>
            <span className="mx-1.5">/</span>
            <span className="text-navy">{activeCompany.name}</span>
          </>
        )}
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[32px] uppercase leading-[1.05] tracking-[-0.01em] text-ink sm:text-[40px]">
            {activeCompany ? activeCompany.name : activeCategory ? activeCategory.name : "All products"}
          </h1>
          <p className="mt-2 text-base text-muted">
            {q
              ? `Results for “${q}”`
              : activeCompany
                ? `Products supplied by ${activeCompany.name}. Send one enquiry for a direct quote.`
                : "Compare price ranges and send one enquiry to multiple suppliers."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeCompany && (
            <Link
              href={buildHref({ company: undefined, page: "1" })}
              className="rounded-control border border-line bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:border-navy/30"
            >
              Clear supplier
            </Link>
          )}
          <p className="text-xs text-faint tabular-nums">Page {page}</p>
        </div>
      </div>

      {activeCompany?.images && activeCompany.images.length > 0 && (
        <div className="mt-5 grid grid-cols-3 gap-2 overflow-hidden rounded-panel sm:gap-3">
          {activeCompany.images.slice(0, 3).map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${src}-${i}`}
              src={src}
              alt={`${activeCompany.name} photo ${i + 1}`}
              className="h-28 w-full object-cover sm:h-40"
              loading="lazy"
            />
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <div className="rounded-panel border border-line bg-white p-3">
            <p className="flex items-center gap-2 px-1 pb-2 text-xs font-bold uppercase tracking-wider text-muted">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Categories
            </p>
            <div className="flex flex-wrap gap-1.5 lg:flex-col">
              <Link
                href={buildHref({ category: undefined, company: undefined, page: "1" })}
                className={`rounded-control px-3 py-2 text-sm font-medium transition ${
                  !activeCategory ? "bg-navy text-white" : "text-navy hover:bg-surface"
                }`}
              >
                All products
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildHref({ category: c.slug, page: "1" })}
                  className={`rounded-control px-3 py-2 text-sm font-medium transition ${
                    activeCategory?.id === c.id ? "bg-navy text-white" : "text-navy hover:bg-surface"
                  }`}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {products.length === 0 ? (
            <div className="rounded-panel border border-dashed border-line bg-white p-12 text-center">
              <p className="text-sm font-semibold text-navy">No products found</p>
              <p className="mt-1 text-sm text-muted">Try a different search term or category.</p>
              <Link href="/products" className="mt-4 inline-block rounded-control bg-navy px-4 py-2 text-sm font-semibold text-white">
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 lg:gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            {page > 1 ? (
              <Link href={buildHref({ page: String(page - 1) })} className="rounded-control border border-line bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-navy/30">
                ← Previous
              </Link>
            ) : (
              <span />
            )}
            {products.length === PAGE_SIZE && (
              <Link href={buildHref({ page: String(page + 1) })} className="rounded-control border border-line bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-navy/30">
                Next →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
