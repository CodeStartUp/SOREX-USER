import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ClipboardList,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { getCategories, getCompanies, getHomepageSettings, listProducts } from "@/lib/server-db";
import { ProductDetailCard } from "@/components/product-detail-card";
import { RecommendedForYou, RecentlyViewedRail } from "@/components/interest-rail";
import { SupplierMarquee } from "@/components/supplier-marquee";
import { HeroRotator, type HeroSlide } from "@/components/hero-rotator";
import { AdBanner } from "@/components/ad-banner";
import { CategoryShelf } from "@/components/category-shelf";

export const revalidate = 120;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const DEFAULT_HEADLINE = ["Source industrial.", "One enquiry.", "Direct quotes."];
const DEFAULT_SUBCOPY =
  "Pumps, valves, motors and fittings from verified Indian manufacturers. Shortlist what you need, send one request, and every supplier quotes you directly.";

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
  const [categories, companies, catalogue, homepage] = await Promise.all([
    getCategories(),
    getCompanies(),
    listProducts({ limit: 500 }),
    getHomepageSettings(),
  ]);

  const headlineLines = (homepage.headline ? homepage.headline.split(/\r?\n/) : DEFAULT_HEADLINE)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);
  const subcopy = homepage.subcopy || DEFAULT_SUBCOPY;

  // Hero media: staff picks first, then real catalogue photography. Both are
  // actual uploads; the box shows its pending tile when neither exists.
  const heroSlides: HeroSlide[] =
    homepage.heroImages && homepage.heroImages.length > 0
      ? homepage.heroImages.map((src, i) => ({
          src,
          alt: `${homepage.heroCaption || "SOREX catalogue"} — image ${i + 1}`,
          label: homepage.heroCaption || undefined,
        }))
      : catalogue
          .filter((p) => Boolean(p.images?.[0]))
          .slice(0, 6)
          .map((p) => ({
            src: p.images[0],
            alt: p.name,
            href: `/products/${p.slug}`,
            label: p.name,
            note: p.companyName,
          }));

  const detailProducts = catalogue.slice(0, 12);

  const categoryCounts = new Map<string, number>();
  for (const product of catalogue) {
    categoryCounts.set(product.categoryId, (categoryCounts.get(product.categoryId) ?? 0) + 1);
  }

  const stats = [
    { label: "Verified suppliers", value: String(companies.length).padStart(2, "0") },
    { label: "Product groups", value: String(categories.length).padStart(2, "0") },
    { label: "Catalogue lines", value: String(catalogue.length).padStart(2, "0") },
  ];

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeLd) }} />

      <AdBanner ads={homepage.ads ?? []} />

      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden bg-surface-muted">
        <div className="mx-auto max-w-[1240px] px-4 pb-9 pt-7 sm:pb-12 lg:pb-14 lg:pt-10">
          <Star className="pointer-events-none absolute right-[-24px] top-8 h-24 w-24 text-ink sm:right-6 lg:hidden" />
          <Star className="pointer-events-none absolute right-24 top-40 hidden h-9 w-9 text-ink/80 lg:block lg:right-[634px] lg:top-[297px] lg:h-14 lg:w-14" />

          <div className="lg:grid lg:grid-cols-[minmax(0,577px)_minmax(0,1fr)] lg:items-stretch lg:gap-14">
            <div>
              <h1 className="max-w-[577px] font-display text-[30px] uppercase leading-[1.02] tracking-[-0.01em] text-ink sm:text-[42px] sm:leading-[1.02] lg:text-[50px] lg:leading-[52px]">
                {headlineLines.map((line, i) => (
                  <span key={`${line}-${i}`}>
                    {line}
                    {i < headlineLines.length - 1 && <br />}
                  </span>
                ))}
              </h1>

              <p className="mt-3 max-w-[545px] text-sm leading-[21px] text-muted sm:mt-4 sm:text-[15px] sm:leading-[22px]">{subcopy}</p>

              <Link
                href="/products"
                className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-control bg-accent px-10 text-[15px] font-medium text-white transition hover:bg-accent-dark sm:mt-6 sm:w-auto"
              >
                Browse products
              </Link>

              <div className="mt-6 grid grid-cols-3 gap-3 sm:mt-7 sm:flex sm:max-w-[596px] sm:items-start sm:gap-8">
                {stats.map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`flex min-w-0 ${i > 0 ? "border-l border-line pl-3 sm:pl-8" : ""}`}
                  >
                    <div className="min-w-0">
                      <p className="font-sans text-[20px] font-bold leading-[27px] tracking-tight text-ink tabular-nums sm:text-[30px] sm:leading-[38px]">
                        {stat.value}
                      </p>
                      <p className="text-[11px] leading-[16px] text-muted sm:max-w-[140px] sm:text-sm sm:leading-5">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <HeroRotator slides={heroSlides} kicker={homepage.heroCaption || "From the catalogue"} />
          </div>
        </div>
      </section>

      {/* ---------- supplier band ---------- */}
      {companies.length > 0 && (
        <section id="suppliers" className="mx-auto mt-10 max-w-[1240px] px-4 lg:mt-14">
          <div className="flex flex-col gap-4 rounded-tile bg-ink px-5 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:gap-x-8 sm:px-8 lg:min-h-[104px]">
            <p className="shrink-0 font-sans text-[11px] font-medium uppercase tracking-[0.3em] text-white/50">
              Suppliers on SOREX
            </p>
            <SupplierMarquee companies={companies} />
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-control border border-white/20 px-3 py-1 text-xs text-white/70 sm:self-auto">
              <ShieldCheck className="h-3.5 w-3.5" /> Checked
            </span>
          </div>
        </section>
      )}

      {/* ---------- catalogue ---------- */}
      <section id="products" className="mx-auto max-w-[1240px] px-4 pt-12 lg:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="section-title">The catalogue</h2>
            <p className="mt-2 max-w-[560px] text-sm leading-[22px] text-muted">
              Every line carries its supplier, specifications and indicative price. Shortlist what
              fits and send one enquiry.
            </p>
            {catalogue.length > 0 && (
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                Showing {detailProducts.length} of {catalogue.length} catalogue lines
              </p>
            )}
          </div>
          <Link
            href="/products"
            className="inline-flex h-10 items-center gap-1.5 rounded-control border border-line-strong px-4 text-sm font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
          >
            All products <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 lg:mt-9 xl:grid-cols-2 lg:gap-5">
          {detailProducts.map((p) => (
            <ProductDetailCard key={p.id} product={p} />
          ))}
        </div>

        {detailProducts.length === 0 && (
          <div className="mt-8 rounded-tile border border-dashed border-line bg-panel p-10 text-center text-sm text-muted">
            No products yet. Seed the database or publish products from the admin panel.
          </div>
        )}

        <div className="mt-9 flex justify-center">
          <Link
            href="/products"
            className="inline-flex h-[52px] w-[218px] items-center justify-center rounded-control border border-line-strong text-base font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
          >
            View all products
          </Link>
        </div>
      </section>

      <CategoryShelf categories={categories} counts={categoryCounts} />

      <div className="mx-auto mt-14 max-w-[1240px] px-4">
        <div className="h-px w-full bg-line" aria-hidden />
      </div>

      {/* ---------- mid-page call ---------- */}
      <section className="mx-auto max-w-[1240px] px-4 pt-12 lg:pt-16">
        <div className="flex flex-col gap-5 rounded-tile border border-line bg-surface-muted px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-10">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
              Missing a line?
            </p>
            <h2 className="mt-2 text-xl font-bold leading-[27px] text-ink sm:text-2xl sm:leading-[32px]">
              Describe the part and we route it to the right supplier.
            </h2>
            <p className="mt-1.5 max-w-[560px] text-sm leading-[22px] text-muted">
              Brand, size, drawing number or a photo — one enquiry covers it.
            </p>
          </div>
          <Link
            href="/enquiry"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-control bg-accent px-6 text-base font-medium text-white transition hover:bg-accent-dark"
          >
            Start an enquiry <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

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
