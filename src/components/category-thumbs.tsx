"use client";

import { useState } from "react";
import { categoryIcon } from "@/components/category-icon";

/**
 * Small stack of real product photos for a category tile. Photos come from
 * live catalogue rows; anything that fails to load falls back to the
 * category glyph so a pasted URL can never leave a broken tile.
 */
export function CategoryThumbs({
  categoryId,
  images,
  size = 56,
  max = 3,
}: {
  categoryId: string;
  images: string[];
  size?: number;
  max?: number;
}) {
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const list = images.filter(Boolean).slice(0, max);
  if (list.length === 0) return null;

  const Icon = categoryIcon(categoryId);

  return (
    <div className="flex items-center gap-1.5">
      {list.map((src, index) => (
        <span
          key={`${src}-${index}`}
          className="relative grid shrink-0 place-items-center overflow-hidden rounded-lg border border-white/80 bg-tile shadow-[0_1px_4px_rgba(15,26,42,0.12)]"
          style={{ width: size, height: size }}
        >
          {broken[index] ? (
            <Icon className="h-1/2 w-1/2 text-navy/35" strokeWidth={1.4} aria-hidden />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
              onError={() => setBroken((prev) => ({ ...prev, [index]: true }))}
            />
          )}
        </span>
      ))}
    </div>
  );
}
