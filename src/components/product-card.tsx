import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import { AddToEnquiry } from "./add-to-enquiry";
import { ProductArt } from "./product-art";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-tile border border-line bg-white transition duration-200 hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-lift">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3]">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <ProductArt product={product} />
        )}
        <span className="absolute left-2.5 top-2.5 rounded-sm bg-white/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-navy shadow-sm ring-1 ring-line">
          {product.categoryName}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-[11px] font-medium uppercase tracking-wide text-muted">{product.companyName}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-navy">
          <Link href={`/products/${product.slug}`} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-accent tabular-nums">{priceLabel(product)}</p>
            <p className="text-[11px] text-muted">per {product.unit || "piece"}</p>
          </div>
          <AddToEnquiry productId={product.id} slug={product.slug} />
        </div>
      </div>
    </article>
  );
}
