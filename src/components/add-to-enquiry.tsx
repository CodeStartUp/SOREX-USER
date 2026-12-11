"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { lineKey, useEnquiry, MAX_ITEMS } from "./enquiry-provider";

export function AddToEnquiry({
  productId,
  slug,
  size = "sm",
  variants,
}: {
  productId: string;
  slug: string;
  size?: "sm" | "lg";
  variants?: Record<string, string>;
}) {
  const { add, items } = useEnquiry();
  const [added, setAdded] = useState(false);
  const key = lineKey(productId, variants);
  const inList = items.some((i) => i.key === key);
  const full = items.length >= MAX_ITEMS && !inList;

  function onClick() {
    if (full) return;
    add({ productId, slug, variants });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  const base =
    "shrink-0 inline-flex items-center justify-center gap-1.5 rounded-control font-medium transition disabled:cursor-not-allowed";
  const sizes = size === "lg" ? "h-12 px-6 text-base" : "h-9 px-4 text-sm";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={full}
      aria-label={full ? "Enquiry list is full" : "Add to enquiry list"}
      className={`${base} ${sizes} ${
        full
          ? "bg-panel text-faint"
          : added || inList
            ? "bg-ink text-white"
            : "bg-accent text-white hover:bg-accent-dark"
      }`}
    >
      {added || inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {full ? "List full" : added ? "Added" : inList ? "In list" : "Add"}
    </button>
  );
}
