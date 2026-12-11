import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ClipboardList,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { getCategories, getCompanies, listProducts } from "@/lib/server-db";
import { ProductCard } from "@/components/product-card";
import { categoryIcon } from "@/components/category-icon";
import { CategoryThumbs } from "@/components/category-thumbs";
import { RecommendedForYou, RecentlyViewedRail } from "@/components/interest-rail";
import { SupplierLogo, SupplierShowcase } from "@/components/supplier-showcase";

export const revalidate = 120;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const homeLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "SOREX",
      url: siteUrl,
      logo: `${siteUrl}/sorex-logo.png`,
    },
    {
      "@type": "WebSite",
      name: "SOREX",
      url: siteUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/products?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden fill="currentColor">
      <path d="M28 0c1.8 15.4 10.8 24.4 28 28-17.2 3.6-26.2 12.6-28 28-1.8-15.4-10.8-24.4-28-28C17.2 24.4 26.2 15.4 28 0Z" />
    </svg>
  );
}

export default async function HomePage() {
  const [categories, companies, products, catalogue] = await Promise.all([
    getCategories(),
    getCompanies(),
    listProducts({ limit: 8 }),
    listProducts({ limit: 500 }),
  ]);

  const countByCategory = new Map<string, number>();
  const imagesByCategory = new Map<string, string[]>();
  for (const product of catalogue) {
    countByCategory.set(product.categoryId, (countByCategory.get(product.categoryId) ?? 0) + 1);
    const shots = imagesByCategory.get(product.categoryId) ?? [];
    if (shots.length < 3 && product.images?.[0]) shots.push(product.images[0]);
    imagesByCategory.set(product.categoryId, shots);
  }

  const ranked = [...categories].sort(
    (a, b) => (countByCategory.get(b.id) ?? 0) - (countByCategory.get(a.id) ?? 0)
  );
  const mosaic = ranked.slice(0, 4);
  const restCategories = ranked.slice(4);

  const newest = products.slice(0, 4);
  const more = products.slice(4, 8);

  const stats = [
    { label: "Verified suppliers", value: String(companies.length).padStart(2, "0") },
    { label: "Product groups", value: String(categories.length).padStart(2, "0") },
    { label: "Catalogue lines", value: String(catalogue.length).padStart(2, "0") },
  ];

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeLd) }} />
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden bg-surface-muted">
        <div className="mx-auto max-w-[1240px] px-4 pb-14 pt-10 sm:pb-20 lg:pb-[116px] lg:pt-[103px]">
          <Star className="pointer-events-none absolute right-[-24px] top-8 h-24 w-24 text-ink sm:right-6 lg:hidden" />
          <Star className="pointer-events-none absolute right-24 top-40 hidden h-9 w-9 text-ink/80 lg:block lg:right-[634px] lg:top-[297px] lg:h-14 lg:w-14" />

          <div className="lg:grid lg:grid-cols-[minmax(0,577px)_minmax(0,1fr)] lg:items-start lg:gap-16">
            <div>
              <h1 className="max-w-[577px] font-display text-[34px] uppercase leading-[1.0] tracking-[-0.01em] text-ink sm:text-[52px] sm:leading-[1.02] lg:text-[64px] lg:leading-[64px]">
                Source industrial.
                <br />
                One enquiry.
                <br />
                Direct quotes.
              </h1>

              <p className="mt-4 max-w-[545px] text-base leading-[22px] text-muted sm:mt-6">
                Pumps, valves, motors and fittings from verified Indian manufacturers. Shortlist what you
                need, send one request, and every supplier quotes you directly.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex h-[52px] w-full items-center justify-center rounded-control bg-accent px-[54px] text-base font-medium text-white transition hover:bg-accent-dark sm:mt-8 sm:w-auto"
              >
                Browse products
              </Link>

              <div className="mt-8 grid grid-cols-3 gap-3 sm:mt-10 sm:flex sm:max-w-[596px] sm:items-start sm:gap-8">
                {stats.map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`flex min-w-0 ${i > 0 ? "border-l border-line pl-3 sm:pl-8" : ""}`}
                  >
                    <div className="min-w-0">
                      <p className="font-sans text-[26px] font-bold leading-[34px] tracking-tight text-ink tabular-nums sm:text-[40px] sm:leading-[54px]">
                        {stat.value}
                      </p>
                      <p className="text-[12px] leading-[17px] text-muted sm:max-w-[140px] sm:text-base sm:leading-[22px]">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <SupplierShowcase companies={companies} products={catalogue} />
          </div>
        </div>
      </section>

      {/* ---------- supplier band ---------- */}
      {companies.length > 0 && (
        <section id="suppliers" className="bg-ink text-white">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 lg:min-h-[122px]">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.3em] text-white/50">
              Suppliers on SOREX
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 sm:gap-x-10">
              {companies.map((c) => (
                <Link
                  key={c.id}
                  href={`/products?company=${c.id}`}
                  className="flex items-center gap-3 text-white/95 transition hover:text-white"
                >
                  <SupplierLogo company={c} size={38} />
                  <span className="font-display text-lg uppercase leading-none sm:text-xl">{c.name}</span>
                </Link>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-control border border-white/20 px-3 py-1 text-xs text-white/70">
              <ShieldCheck className="h-3.5 w-3.5" /> Checked
            </span>
          </div>
        </section>
      )}

      {/* ---------- new arrivals ---------- */}
      <section id="products" className="mx-auto max-w-[1240px] px-4 pt-14 lg:pt-[72px]">
        <h2 className="section-title text-center">New arrivals</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-5">
          {newest.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {products.length === 0 && (
          <div className="mt-8 rounded-tile border border-dashed border-line bg-panel p-10 text-center text-sm text-muted">
            No products yet. Seed the database or publish products from the admin panel.
          </div>
        )}
        <div className="mt-9 flex justify-center">
          <Link
            href="/products"
            className="inline-flex h-[52px] w-[218px] items-center justify-center rounded-control border border-line-strong text-base font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
          >
            View all
          </Link>
        </div>
      </section>

      <div className="mx-auto mt-14 max-w-[1240px] px-4">
        <div className="h-px w-full bg-line" aria-hidden />
      </div>

      {/* ---------- more from the catalogue ---------- */}
      {more.length > 0 && (
        <section className="mx-auto max-w-[1240px] px-4 pt-14">
          <h2 className="section-title text-center">More from the catalogue</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-5">
            {more.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="mt-9 flex justify-center">
            <Link
              href="/products"
              className="inline-flex h-[52px] w-[218px] items-center justify-center rounded-control border border-line-strong text-base font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
            >
              View all
            </Link>
          </div>
        </section>
      )}

      <RecommendedForYou
        catalogue={catalogue.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          companyId: p.companyId,
          companyName: p.companyName,
          categoryId: p.categoryId,
          categoryName: p.categoryName,
          images: p.images,
          priceMinMinor: p.priceMinMinor,
          priceMaxMinor: p.priceMaxMinor,
          priceOnRequest: p.priceOnRequest,
          unit: p.unit,
          keywords: p.keywords ?? [],
        }))}
      />

      <div className="mx-auto max-w-[1240px] px-4">
        <RecentlyViewedRail availableIds={catalogue.map((p) => p.id)} />
      </div>

      {/* ---------- categories ---------- */}
      <section id="categories" className="mx-auto max-w-[1240px] px-4 pt-14 lg:pt-20">
        <div className="rounded-shell bg-panel px-4 pb-6 pt-8 sm:px-8 sm:pb-10 sm:pt-12 lg:px-16 lg:pb-16 lg:pt-[70px]">
          <h2 className="section-title text-center">Browse by category</h2>

          <div className="mt-8 space-y-4 lg:mt-10 lg:space-y-5">
            {[mosaic.slice(0, 2), mosaic.slice(2, 4)].map((row, rowIndex) =>
              row.length > 0 ? (
                <div
                  key={rowIndex}
                  className={`grid gap-4 sm:grid-cols-2 lg:gap-5 ${
                    rowIndex === 0 ? "lg:grid-cols-[407fr_684fr]" : "lg:grid-cols-[684fr_407fr]"
                  }`}
                >
                  {row.map((c) => {
                    const Icon = categoryIcon(c.id);
                    const count = countByCategory.get(c.id) ?? 0;
                    return (
                      <Link
                        key={c.id}
                        href={`/products?category=${c.slug}`}
                        className="group relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-tile bg-white p-5 transition hover:ring-1 hover:ring-accent/50 sm:min-h-[220px] lg:min-h-[289px] lg:p-7"
                      >
                        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
                        <Icon
                          className="absolute -bottom-4 -right-3 h-28 w-28 text-ink/[0.06] transition group-hover:text-accent/10 lg:h-44 lg:w-44"
                          strokeWidth={1.25}
                          aria-hidden
                        />
                        <p className="relative font-sans text-[24px] font-bold leading-[32px] text-ink sm:text-[28px] sm:leading-[36px] lg:text-[36px] lg:leading-[49px]">
                          {c.name}
                        </p>
                        <div className="relative flex items-end justify-between gap-3">
                          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted tabular-nums">
                            {String(count).padStart(2, "0")} products
                            <span className="inline-flex items-center gap-1 text-ink opacity-0 transition group-hover:opacity-100">
                              Browse <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </p>                          <span className="shrink-0">
                            <span className="sm:hidden">
                              <CategoryThumbs
                                categoryId={c.id}
                                images={imagesByCategory.get(c.id) ?? []}
                                size={36}
                                max={2}
                              />
                            </span>
                            <span className="hidden sm:block lg:hidden">
                              <CategoryThumbs
                                categoryId={c.id}
                                images={imagesByCategory.get(c.id) ?? []}
                                size={40}
                                max={2}
                              />
                            </span>
                            <span className="hidden lg:block">
                              <CategoryThumbs
                                categoryId={c.id}
                                images={imagesByCategory.get(c.id) ?? []}
                                size={52}
                                max={3}
                              />
                            </span>
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : null
            )}
          </div>

          {restCategories.length > 0 && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-5 lg:grid-cols-3 lg:gap-5">
              {restCategories.map((c) => {
                const Icon = categoryIcon(c.id);
                const count = countByCategory.get(c.id) ?? 0;
                return (
                  <Link
                    key={c.id}
                    href={`/products?category=${c.slug}`}
                    className="group flex items-center gap-3 rounded-tile bg-white p-4 transition hover:ring-1 hover:ring-accent/50"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-panel text-ink transition group-hover:bg-ink group-hover:text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-lg font-bold leading-6 text-ink">{c.name}</span>
                      <span className="block text-xs text-muted tabular-nums">{count} products</span>
                    </span>
                    <CategoryThumbs
                      categoryId={c.id}
                      images={imagesByCategory.get(c.id) ?? []}
                      size={32}
                      max={2}
                    />
                    <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-faint transition group-hover:text-ink" />
                  </Link>
                );
              })}
            </div>
          )}

          <div className="mt-6 flex justify-center lg:mt-8">
            <Link
              href="/categories"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-control border border-line-strong bg-white px-6 text-sm font-semibold text-ink transition hover:border-ink hover:bg-ink hover:text-white"
            >
              View all categories
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- process ---------- */}
      <section id="process" className="mx-auto max-w-[1240px] px-4 pt-16 lg:pt-[88px]">
        <div className="flex items-end justify-between gap-4">
          <h2 className="section-title">How sourcing works</h2>
          <p className="hidden max-w-[320px] text-right text-sm leading-[22px] text-muted sm:block">
            Three steps, no account, no cart. Suppliers call you — that is the whole flow.
          </p>
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-3 lg:gap-5">
          {[
            {
              icon: Search,
              title: "Find products",
              text: "Search or browse categories and compare indicative price ranges across suppliers.",
            },
            {
              icon: ClipboardList,
              title: "Shortlist",
              text: "Add one or many products to a single enquiry list. Quantities and notes are optional.",
            },
            {
              icon: Truck,
              title: "Get called",
              text: "Send once. Each supplier receives only their items and contacts you with a quote.",
            },
          ].map((step, index) => (
            <li
              key={step.title}
              className="flex min-h-[220px] flex-col justify-between rounded-tile border border-line p-6 lg:min-h-[240px] lg:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="font-display text-[32px] leading-none text-ink/20 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <step.icon className="h-5 w-5 text-accent" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-xl font-bold leading-[27px] text-ink">{step.title}</h3>
                <p className="mt-2 text-base leading-[22px] text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- enquiry CTA ---------- */}
      <section className="mx-auto mt-16 max-w-[1240px] px-4 pb-16 lg:mt-20 lg:pb-20">
        <div className="rounded-tile bg-ink px-6 py-10 text-white sm:px-10 lg:flex lg:min-h-[180px] lg:items-center lg:justify-between lg:gap-10 lg:px-16 lg:py-9">
          <h2 className="max-w-[551px] font-display text-[28px] uppercase leading-[1.12] sm:text-[34px] lg:text-[40px] lg:leading-[45px]">
            Ready to shortlist? One enquiry. Every supplier.
          </h2>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:w-[349px] lg:shrink-0 lg:flex-col">
            <Link
              href="/enquiry"
              className="inline-flex h-12 items-center justify-center rounded-control bg-white px-6 text-base font-medium text-ink transition hover:bg-white/85"
            >
              Open enquiry list
            </Link>
            <Link
              href="/products"
              className="inline-flex h-12 items-center justify-center rounded-control border border-white/30 px-6 text-base font-medium text-white transition hover:border-white"
            >
              Browse products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
