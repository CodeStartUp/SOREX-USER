import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Building2, CheckCircle2, MapPin, Phone, ShieldCheck } from "lucide-react";
import { getCategories, getProductBySlug, listProducts } from "@/lib/server-db";
import { priceLabel } from "@/lib/format";
import { specChips } from "@/lib/specs";
import { AddToEnquiry } from "@/components/add-to-enquiry";
import { ProductCard } from "@/components/product-card";
import { ProductArt } from "@/components/product-art";

export const revalidate = 120;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const rawTitle = (product.seoTitle || `${product.name} — ${priceLabel(product)}`).trim();
  const title = /sorex/i.test(rawTitle) ? rawTitle : `${rawTitle} | SOREX`;
  return {
    // Absolute bypasses the layout's "%s | SOREX" template — seeded SEO titles
    // already carry the brand and doubling it reads badly in results.
    title: { absolute: title },
    description:
      product.seoDescription ||
      `${product.name} from ${product.companyName}. ${product.description.slice(0, 140)}`,
    keywords: product.keywords,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.description.slice(0, 160),
      images: product.images?.[0] ? [product.images[0]] : undefined,
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, categories] = await Promise.all([
    listProducts({ categoryId: product.categoryId, limit: 5 }),
    getCategories(),
  ]);
  const relatedOnly = related.filter((p) => p.id !== product.id).slice(0, 4);
  const categorySlug = categories.find((c) => c.id === product.categoryId)?.slug ?? product.categoryId;

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.id,
    brand: { "@type": "Brand", name: product.companyName },
    image: product.images?.length ? product.images : undefined,
    offers: product.priceOnRequest || product.priceMinMinor == null
      ? undefined
      : {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: (product.priceMinMinor / 100).toFixed(2),
          highPrice: ((product.priceMaxMinor ?? product.priceMinMinor) / 100).toFixed(2),
          offerCount: 1,
          availability: "https://schema.org/InStock",
        },
  };

  const image = product.images?.[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <nav className="text-xs text-muted">
        <Link href="/" className="hover:text-navy">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/products" className="hover:text-navy">Products</Link>
        <span className="mx-1.5">/</span>
        <Link href={`/products?category=${categorySlug}`} className="hover:text-navy">
          {product.categoryName}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-navy">{product.name}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-panel border border-line bg-white">
            {image ? (
              <Image src={image} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" priority />
            ) : (
              <ProductArt product={product} />
            )}
          </div>

          <div className="mt-5 rounded-panel border border-line bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted">Product details</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-navy/80">{product.description}</p>

            {product.specs && product.specs.length > 0 ? (
              <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-sm sm:grid-cols-3">
                {product.specs.map((spec) => (
                  <div key={`${spec.label}-${spec.value}`} className="bg-white p-3">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">{spec.label}</dt>
                    <dd className="mt-1 font-semibold text-navy tabular-nums">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              specChips(product, 4).length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {specChips(product, 4).map((chip) => (
                    <span
                      key={chip}
                      className="rounded-sm border border-navy/10 bg-surface px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-navy/70 tabular-nums"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )
            )}

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-surface p-3">
                <dt className="text-xs text-muted">Category</dt>
                <dd className="mt-0.5 font-semibold text-navy">{product.categoryName}</dd>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <dt className="text-xs text-muted">Unit</dt>
                <dd className="mt-0.5 font-semibold text-navy">per {product.unit || "piece"}</dd>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <dt className="text-xs text-muted">Min. order</dt>
                <dd className="mt-0.5 font-semibold text-navy tabular-nums">{product.minOrderQty || 1} {product.unit || "piece"}</dd>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <dt className="text-xs text-muted">Price</dt>
                <dd className="mt-0.5 font-semibold text-accent tabular-nums">{priceLabel(product)}</dd>
              </div>
            </dl>

            {product.keywords?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {product.keywords.map((k) => (
                  <span key={k} className="rounded-full bg-navy-100 px-2.5 py-1 text-[11px] font-medium text-navy/70">
                    {k}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="rounded-panel border border-line bg-white p-6 card-shadow lg:sticky lg:top-24">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{product.categoryName}</p>
            <h1 className="mt-1 text-2xl font-extrabold leading-snug tracking-tight text-navy">{product.name}</h1>
            <p className="mt-2 text-sm text-muted">{product.companyName}</p>

            <div className="mt-5 rounded-xl bg-surface p-4">
              <p className="text-xs text-muted">Indicative price</p>
              <p className="mt-1 text-2xl font-black text-accent tabular-nums">{priceLabel(product)}</p>
              <p className="mt-1 text-xs text-muted">per {product.unit || "piece"} · final quote from supplier</p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <AddToEnquiry productId={product.id} slug={product.slug} size="lg" />
              <Link
                href="/enquiry"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-line text-sm font-semibold text-navy transition hover:border-navy/30 hover:bg-surface"
              >
                View enquiry list
              </Link>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-navy/75">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Send one enquiry for multiple products</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> Supplier contacts you directly</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> No signup, no payment</li>
            </ul>

            <div className="mt-6 border-t border-line pt-5">
              <p className="flex items-center gap-2 text-sm font-bold text-navy">
                <Building2 className="h-4 w-4" /> {product.companyName}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Verified supplier
              </p>
              <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                <Phone className="h-3.5 w-3.5" /> Contact is shared after you submit an enquiry
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                <MapPin className="h-3.5 w-3.5" /> India
              </p>
            </div>
          </div>
        </div>
      </div>

      {relatedOnly.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold tracking-tight text-navy">More in {product.categoryName}</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {relatedOnly.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
