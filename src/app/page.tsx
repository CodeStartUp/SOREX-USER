import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  Search,
  ShieldCheck,
  Truck,
  Waves,
  Gauge,
  Cog,
  CircleDashed,
  Cable,
  Wrench,
} from "lucide-react";
import { getCategories, getCompanies, listProducts } from "@/lib/server-db";
import { ProductCard } from "@/components/product-card";

export const revalidate = 120;

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  pumps: Waves,
  valves: Gauge,
  motors: Cog,
  bearings: CircleDashed,
  "pipes-fittings": Wrench,
  electrical: Cable,
};

export default async function HomePage() {
  const [categories, companies, products] = await Promise.all([
    getCategories(),
    getCompanies(),
    listProducts({ limit: 8 }),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 opacity-[0.07]" aria-hidden>
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-white blur-3xl" />
          <div className="absolute right-0 top-32 h-96 w-96 rounded-full bg-accent blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/70">
              <BadgeCheck className="h-3.5 w-3.5 text-accent" /> Verified industrial suppliers
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Source industrial products.
              <span className="block text-white/60">One enquiry, multiple suppliers.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70">
              Browse pumps, valves, motors and fittings. Add products to your enquiry list, send one
              request, and suppliers call you back with a quote. No signup, no checkout.
            </p>

            <form action="/products" className="mt-8 flex max-w-xl gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                <input
                  name="q"
                  placeholder="What are you looking for?"
                  className="h-12 w-full rounded-xl border border-white/15 bg-white/10 pl-10 pr-4 text-sm text-white placeholder:text-white/50 outline-none backdrop-blur focus:border-white/40"
                  aria-label="Search products"
                />
              </div>
              <button className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-bold text-white transition hover:bg-accent-dark">
                Search <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
              <span><strong className="text-white">{companies.length}</strong> verified suppliers</span>
              <span><strong className="text-white">{categories.length}</strong> categories</span>
              <span><strong className="text-white">1</strong> combined enquiry</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-navy">Browse by category</h2>
            <p className="mt-1 text-sm text-muted">Jump straight to the product type you need.</p>
          </div>
          <Link href="/products" className="hidden text-sm font-semibold text-accent hover:underline sm:block">
            View all products
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => {
            const Icon = categoryIcons[c.id] ?? Cog;
            return (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-line bg-white p-4 card-shadow transition hover:-translate-y-0.5 hover:border-navy/20"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-100 text-navy transition group-hover:bg-navy group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-navy">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-navy">Latest products</h2>
            <p className="mt-1 text-sm text-muted">Indicative price ranges. Suppliers confirm the final quote.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-accent hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {products.length === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted">
            No products yet. Seed the database or publish products from the admin panel.
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-4 rounded-2xl bg-white p-6 ring-1 ring-line sm:grid-cols-3">
          {[
            { icon: Search, title: "1. Find products", text: "Search or browse categories and compare price ranges." },
            { icon: ClipboardList, title: "2. Shortlist", text: "Add one or many products to your enquiry list." },
            { icon: Truck, title: "3. Get called", text: "Send once. Each supplier receives your request and contacts you." },
          ].map((s) => (
            <div key={s.title} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-white">
                <s.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-navy">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {companies.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-navy">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Suppliers on SOREX
            </p>
            <div className="flex flex-wrap gap-2">
              {companies.map((c) => (
                <span key={c.id} className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted ring-1 ring-line">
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
