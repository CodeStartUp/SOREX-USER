"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/types";
import { ProductArt } from "./product-art";

/**
 * Product photo with a local fallback. Suppliers paste arbitrary third-party
 * URLs, so a photo can 404 or be blocked by its host at any time — the tile
 * must degrade to the blueprint art instead of showing a broken image.
 * Parent must be positioned (next/image `fill`).
 */
export function ProductImage({
  product,
  src,
  sizes,
  priority = false,
  className = "object-cover",
  dense = false,
}: {
  product: Product;
  src?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  dense?: boolean;
}) {
  const [broken, setBroken] = useState(false);

  if (!src || broken) return <ProductArt product={product} dense={dense} />;

  return (
    <Image
      src={src}
      alt={product.name}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setBroken(true)}
    />
  );
}
