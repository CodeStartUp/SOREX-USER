import Link from "next/link";
import type { Product } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import { AddToEnquiry } from "./add-to-enquiry";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0];

  return (
    <article className="group flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-tile bg-tile"
      >
        <ProductImage
          product={product}
          src={image}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <h3 className="line-clamp-2 text-[15px] font-bold leading-[21px] text-ink sm:text-[20px] sm:leading-[27px]">
          <Link href={`/products/${product.slug}`} className="transition hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 truncate text-sm leading-[19px] text-muted">
          {product.companyName} · {product.categoryName}
        </p>

        <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="truncate text-[18px] font-bold leading-[26px] text-accent tabular-nums sm:text-[24px] sm:leading-[32px]">
              {priceLabel(product)}
            </p>
            <p className="text-[11px] text-faint sm:text-xs">per {product.unit || "piece"}</p>
          </div>
          <AddToEnquiry productId={product.id} slug={product.slug} />
        </div>
      </div>
    </article>
  );
}
