import Link from "next/link";
import Image from "next/image";

const columns = [
  {
    title: "Catalogue",
    links: [
      { href: "/products", label: "All products" },
      { href: "/#products", label: "New arrivals" },
      { href: "/#categories", label: "Categories" },
      { href: "/#suppliers", label: "Suppliers" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/#process", label: "How sourcing works" },
      { href: "/enquiry", label: "Send an enquiry" },
      { href: "/products", label: "Price ranges" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/products", label: "Search products" },
      { href: "/enquiry", label: "Your shortlist" },
      { href: "/enquiry", label: "Supplier onboarding" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-panel text-ink">
      <div className="mx-auto max-w-[1240px] px-4 pb-0 pt-12 sm:pt-[150px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-8">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label="SOREX home">
              <Image src="/sorex-logo.png" alt="" width={112} height={90} className="h-10 w-auto" />
              <span className="font-display text-[34px] leading-none tracking-[-0.02em]">SOREX</span>
            </Link>
            <p className="mt-6 max-w-[248px] text-sm leading-[22px] text-muted">
              Industrial products from verified Indian manufacturers. Shortlist what you need and send
              one enquiry — suppliers come back with a direct quote.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-control border border-line-strong px-3 py-1.5 text-xs text-ink/70">
              Enquiry-only · no checkout
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-base font-medium uppercase tracking-[0.16em] text-ink">
                {column.title}
              </h3>
              <ul className="mt-6 space-y-3 text-base leading-[22px] text-muted">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <Link className="transition hover:text-ink" href={link.href}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SOREX. Prices are indicative; suppliers confirm the final quote.</p>
          <p className="text-faint">No payment is collected on this site.</p>
        </div>
      </div>
    </footer>
  );
}
