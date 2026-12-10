import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  ClipboardList,
  Factory,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { getCategories, getCompanies, listProducts } from "@/lib/server-db";
import { ProductCard } from "@/components/product-card";
import { categoryIcon } from "@/components/category-icon";

export const revalidate = 120;

export default async function HomePage() {
  const [categories, companies, products, catalogue] = await Promise.all([
    getCategories(),
    getCompanies(),
    listProducts({ limit: 8 }),
    listProducts({ limit: 500 }),
  ]);

  const countByCategory = new Map<string, number>();
  for (const product of catalogue) {
    countByCategory.set(product.categoryId, (countByCategory.get(product.categoryId) ?? 0) + 1);
  }

  const stats = [
    { label: "Suppliers", value: String(companies.length).padStart(2, "0") },
    { label: "Categories", value: String(categories.length).padStart(2, "0") },
    { label: "Product lines", value: String(catalogue.length).padStart(2, "0") },
    { label: "Enquiry mode", value: "RFQ" },
  ];

  return (
    <div>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="blueprint-grid-dark pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="pointer-events-none absolute -left-40 -top-24 h-96 w-96 rounded-full bg-white/[0.05] blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-1/4 h-[28rem] w-[28rem] rounded-full bg-accent/20 blur-3xl" aria-hidden />

        <div className="relative mx-auto max-w-7xl px-4 pb-0 pt-14 sm:pt-20">
          <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/65">
                <BadgeCheck className="h-3.5 w-3.5 text-accent" /> Verified industrial suppliers
              </p>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Source industrial
                <br className="hidden sm:block" /> products.
                <span className="mt-2 block text-lg font-semibold leading-snug text-white/55 sm:text-xl">
                  One enquiry. Multiple suppliers. Direct factory quotes.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/70">
                Browse pumps, valves, motors and fittings from verified Indian manufacturers.
                Shortlist what you need, send a single request, and each supplier comes back to you
                with a quote. No signup, no checkout.
              </p>

              <form action="/products" className="mt-8 flex max-w-xl gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/45" />
                  <input
                    name="q"
                    placeholder="Search a pump, valve, motor, bearing…"
                    className="h-12 w-full rounded-control border border-white/15 bg-white/10 pl-10 pr-4 text-sm text-white placeholder:text-white/45 outline-none backdrop-blur transition focus:border-white/40 focus:bg-white/[0.14]"
                    aria-label="Search products"
                  />
                </div>
                <button className="inline-flex h-12 shrink-0 items-center gap-2 rounded-control bg-accent px-5 text-sm font-bold text-white transition hover:bg-accent-dark">
                  Search <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* live catalogue board */}
            <div className="relative">
              <div className="rounded-panel border border-white/12 bg-white/[0.04] p-1.5 backdrop-blur">
                <div className="rounded-tile border border-white/10 bg-navy-soft/70 p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white/45">
                      Live catalogue
                    </p>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300/80">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> online
                    </span>
                  </div>

                  <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
                    {stats.map((stat) => (
                      <div key={stat.label} className="flex items-baseline justify-between py-2.5">
                        <dt className="text-[13px] text-white/55">{stat.label}</dt>
                        <dd className="font-mono text-lg font-semibold tabular-nums text-white">{stat.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-4 text-[11px] leading-relaxed text-white/40">
                    Catalogue synced from the supplier panel. Prices are indicative — the supplier
                    confirms the final quote.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* value strip */}
          <div className="mt-12 grid divide-white/10 border-t border-white/10 sm:grid-cols-3 sm:divide-x">
            {[
              { icon: Factory, title: "Direct factory quotes", text: "No distributor markup, straight from the maker." },
              { icon: ShieldCheck, title: "Verified industrial suppliers", text: "Every listing belongs to a checked manufacturer." },
              { icon: ClipboardList, title: "Multi-supplier RFQ", text: "One shortlist, one send, every supplier responds." },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 py-5 sm:px-5 sm:first:pl-0 sm:last:pr-0">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/50">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- categories ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">Browse</p>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-navy">Shop by category</h2>
            <p className="mt-1 text-sm text-muted">Jump straight to the product family you need.</p>
          </div>
          <Link
            href="/products"
            className="hidden items-center gap-1 text-sm font-semibold text-navy hover:text-accent sm:inline-flex"
          >
            View all products <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => {
            const Icon = categoryIcon(c.id);
            const count = countByCategory.get(c.id) ?? 0;
            return (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="group flex items-center gap-3 rounded-tile border border-line bg-white px-4 py-3.5 transition hover:border-navy/30 hover:bg-white hover:shadow-lift"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-navy/10 bg-navy-100 text-navy transition group-hover:border-navy group-hover:bg-navy group-hover:text-white">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-navy">{c.name}</span>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted tabular-nums">
                    {String(count).padStart(2, "0")} products
                  </span>
                </span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- latest products ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">Catalogue</p>
            <h2 className="mt-1.5 text-xl font-bold tracking-tight text-navy">Latest products</h2>
            <p className="mt-1 text-sm text-muted">Indicative price ranges. Suppliers confirm the final quote.</p>
          </div>
          <Link href="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-accent">
            View all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {products.length === 0 && (
          <div className="mt-6 rounded-panel border border-dashed border-line bg-white p-10 text-center text-sm text-muted">
            No products yet. Seed the database or publish products from the admin panel.
          </div>
        )}
      </section>

      {/* ---------- how sourcing works ---------- */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">Process</p>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-navy">How sourcing works</h2>
            </div>
            <p className="max-w-sm text-sm text-muted">
              Three steps, no account, no cart. Suppliers call you — that is the whole flow.
            </p>
          </div>

          <ol className="mt-9 grid gap-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
            {[
              { icon: Search, title: "Find products", text: "Search or browse categories and compare indicative price ranges across suppliers." },
              { icon: ClipboardList, title: "Shortlist", text: "Add one or many products to a single enquiry list. Quantities and notes are optional." },
              { icon: Truck, title: "Get called", text: "Send once. Each supplier receives only their items and contacts you with a quote." },
            ].map((step, index) => (
              <li key={step.title} className="sm:px-7 sm:first:pl-0 sm:last:pr-0">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-4xl font-semibold leading-none text-navy/15 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <step.icon className="h-4 w-4 text-accent" />
                </div>
                <h3 className="mt-4 text-sm font-bold uppercase tracking-[0.12em] text-navy">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- suppliers ---------- */}
      {companies.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" /> Suppliers on SOREX
            </p>
            <div className="flex flex-wrap gap-2">
              {companies.map((c) => (
                <span
                  key={c.id}
                  className="rounded-sm border border-line bg-white px-2.5 py-1 text-xs font-medium text-navy/75"
                >
                  {c.name}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
