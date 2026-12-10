import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <Image src="/logo.jpg" alt="SOREX" width={40} height={40} className="h-10 w-10 rounded-md bg-white object-contain p-0.5" />
            <span className="text-lg font-extrabold tracking-[0.18em]">SOREX</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
            Industrial products from verified suppliers. Compare, shortlist and send one enquiry — no
            signup, no checkout.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50">Browse</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-white" href="/products">All products</Link></li>
            <li><Link className="hover:text-white" href="/products?category=pumps">Pumps</Link></li>
            <li><Link className="hover:text-white" href="/products?category=valves">Valves</Link></li>
            <li><Link className="hover:text-white" href="/products?category=motors">Motors</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50">For buyers</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-white" href="/enquiry">Your enquiry list</Link></li>
            <li><Link className="hover:text-white" href="/products">How enquiries work</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50">Suppliers</h3>
          <p className="mt-4 text-sm text-white/70">
            Supplier onboarding is handled by the SOREX team.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/50">
        © {new Date().getFullYear()} SOREX. Prices are indicative; suppliers confirm the final quote.
      </div>
    </footer>
  );
}
