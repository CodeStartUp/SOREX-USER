import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";

export function SiteFooter({
  categories,
}: {
  categories: { name: string; slug: string }[];
}) {
  const topCategories = categories.slice(0, 6);

  return (
    <footer className="border-t border-line bg-panel text-ink">
      <div className="mx-auto max-w-[1280px] px-4 pb-0 pt-12 sm:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label="SOREX home">
              <Image src="/sorex-logo.png" alt="" width={112} height={90} className="h-10 w-auto" />
              <span className="font-display text-[32px] leading-none tracking-[-0.02em]">SOREX</span>
            </Link>
            <p className="mt-5 max-w-[300px] text-sm leading-[22px] text-muted">
              Industrial products from verified Indian manufacturers. Shortlist what you need and send
              one enquiry — suppliers come back with a direct quote.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-control border border-line-strong px-3 py-1.5 text-xs text-ink/70">
              Enquiry-only · no checkout
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-muted">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-faint" strokeWidth={1.75} />
                Enquiries handled inside the shortlist
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-faint" strokeWidth={1.75} />
                Suppliers across India
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-ink">Categories</h3>
            <ul className="mt-5 space-y-2.5 text-sm leading-[22px] text-muted">
              {topCategories.map((c) => (
                <li key={c.slug}>
                  <Link className="transition hover:text-ink" href={`/products?category=${encodeURIComponent(c.slug)}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link className="inline-flex items-center gap-1 font-medium text-accent transition hover:text-accent-dark" href="/products">
                  All products
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-ink">Sourcing</h3>
            <ul className="mt-5 space-y-2.5 text-sm leading-[22px] text-muted">
              <li>
                <Link className="transition hover:text-ink" href="/#process">
                  How sourcing works
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-ink" href="/#suppliers">
                  Suppliers
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-ink" href="/#categories">
                  Browse categories
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-ink" href="/enquiry">
                  Send an enquiry
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-ink">Help</h3>
            <ul className="mt-5 space-y-2.5 text-sm leading-[22px] text-muted">
              <li>
                <Link className="transition hover:text-ink" href="/products">
                  Search products
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-ink" href="/enquiry">
                  Your shortlist
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-ink" href="/#process">
                  Price ranges
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-ink" href="/#process">
                  Supplier onboarding
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SOREX. Prices are indicative; suppliers confirm the final quote.</p>
          <p className="text-faint">No payment is collected on this site.</p>
        </div>
      </div>
    </footer>
  );
}
