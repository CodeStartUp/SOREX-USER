import Link from "next/link";
import { ArrowRight, PackageCheck } from "lucide-react";
import type { Product } from "@/lib/types";
import { priceLabel } from "@/lib/format";
import { AddToEnquiry } from "./add-to-enquiry";
import { ProductImage } from "./product-image";

/**
 * Full-width catalogue row: image, identity, the first few specifications and
 * the price band, with the shortlist action next to it. Used on the home page
 * in place of the category mosaic so the products themselves carry the page.
 */
export function ProductDetailCard({ product }: { product: Product }) {
  const image = product.images?.[0];
  const specs = (product.specs ?? []).filter((s) => s.label && s.value).slice(0, 4);
  const isRequest = product.priceOnRequest || (product.priceMinMinor == null && product.priceMaxMinor == null);

  return (
    <article className="group grid overflow-hidden rounded-tile border border-line bg-white transition hover:border-line-strong sm:grid-cols-[minmax(0,230px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,210px)_minmax(0,1fr)]">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-tile sm:aspect-auto sm:h-full sm:min-h-[220px]"
        aria-label={product.name}
      >
        <ProductImage
          product={product}
          src={image}
          sizes="(max-width: 640px) 100vw, 320px"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur">
          {product.categoryName}
        </span>
      </Link>

      <div className="flex min-w-0 flex-col p-4 sm:p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-[17px] font-bold leading-[23px] text-ink sm:text-[20px] sm:leading-[27px]">
              <Link href={`/products/${product.slug}`} className="transition hover:text-accent">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 truncate text-sm text-muted">{product.companyName}</p>
          </div>
          {product.minOrderQty ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] text-muted">
              MOQ {product.minOrderQty}
            </span>
          ) : null}
        </div>

        {product.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-[21px] text-muted">{product.description}</p>
        )}

        {specs.length > 0 && (
          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {specs.map((spec) => (
              <div key={spec.label} className="flex min-w-0 items-baseline gap-1.5 text-[12px]">
                <dt className="text-faint">{spec.label}</dt>
                <dd className="truncate font-medium text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <div className="min-w-0">
            <p className="text-[19px] font-bold leading-[26px] tabular-nums text-accent sm:text-[22px]">
              {priceLabel(product)}
            </p>
            <p className="flex items-center gap-1 text-[11px] text-faint">
              <PackageCheck className="h-3 w-3" aria-hidden />
              {isRequest ? "Quoted per enquiry" : `Indicative · per ${product.unit || "piece"}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-control border border-line-strong px-3.5 text-sm font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
            >
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <AddToEnquiry productId={product.id} slug={product.slug} />
          </div>
        </div>
      </div>
    </article>
  );
}
