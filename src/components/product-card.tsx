import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { initials, priceLabel } from "@/lib/format";
import { AddToEnquiry } from "./add-to-enquiry";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white card-shadow transition hover:-translate-y-0.5 hover:border-navy/20">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3] bg-surface">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy-100 via-white to-slate-100">
            <span className="text-2xl font-black tracking-tight text-navy/25">{initials(product.name)}</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-navy/30">SOREX</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-navy shadow-sm ring-1 ring-line">
          {product.categoryName}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-xs font-medium text-muted">{product.companyName}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-navy">
          <Link href={`/products/${product.slug}`} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-accent">{priceLabel(product)}</p>
            <p className="text-[11px] text-muted">per {product.unit || "piece"}</p>
          </div>
          <AddToEnquiry productId={product.id} slug={product.slug} />
        </div>
      </div>
    </article>
  );
}
