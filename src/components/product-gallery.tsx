"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { ProductImage } from "./product-image";
import { ProductArt } from "./product-art";

function Thumb({
  product,
  src,
  active,
  onSelect,
  index,
}: {
  product: Product;
  src: string;
  active: boolean;
  onSelect: () => void;
  index: number;
}) {
  const [broken, setBroken] = useState(false);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Show image ${index + 1}`}
      aria-pressed={active}
      className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-tile transition sm:w-20 ${
        active ? "border-accent ring-1 ring-accent/30" : "border-line hover:border-line-strong"
      }`}
    >
      {broken ? (
        <ProductArt product={product} dense />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      )}
    </button>
  );
}

export function ProductGallery({ product }: { product: Product }) {
  const images = (product.images ?? []).filter((s): s is string => typeof s === "string" && s.trim().length > 0);
  const [active, setActive] = useState(0);
  const safeActive = active < images.length ? active : 0;
  const current = images[safeActive];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-tile border border-line bg-tile sm:aspect-[4/3]">
        <ProductImage
          product={product}
          src={current}
          sizes="(max-width: 1024px) 100vw, 55vw"
          priority
        />
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-control bg-white/90 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-ink shadow-sm">
            {safeActive + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1"
          aria-label="Product images"
        >
          {images.map((src, index) => (
            <Thumb
              key={`${src}-${index}`}
              product={product}
              src={src}
              active={index === safeActive}
              onSelect={() => setActive(index)}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
