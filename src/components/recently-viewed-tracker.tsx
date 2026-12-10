"use client";

import { useEffect } from "react";
import { recordRecentlyViewed } from "@/lib/recently-viewed";
import type { Product } from "@/lib/types";

/** Records a product view in localStorage so "Recently viewed" can be honest. */
export function RecentlyViewedTracker({ product }: { product: Product }) {
  useEffect(() => {
    recordRecentlyViewed({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      companyName: product.companyName,
      categoryId: product.categoryId,
      categoryName: product.categoryName,
      image: product.images?.[0],
      priceMinMinor: product.priceMinMinor,
      priceMaxMinor: product.priceMaxMinor,
      priceOnRequest: product.priceOnRequest,
      unit: product.unit,
    });
  }, [product]);

  return null;
}
