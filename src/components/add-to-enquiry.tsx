"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { useEnquiry, MAX_ITEMS } from "./enquiry-provider";

export function AddToEnquiry({
  productId,
  slug,
  size = "sm",
}: {
  productId: string;
  slug: string;
  size?: "sm" | "lg";
}) {
  const { add, items } = useEnquiry();
  const [added, setAdded] = useState(false);
  const inList = items.some((i) => i.productId === productId);
  const full = items.length >= MAX_ITEMS && !inList;

  function onClick() {
    if (full) return;
    add({ productId, slug });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition disabled:cursor-not-allowed";
  const sizes =
    size === "lg" ? "h-12 px-6 text-base" : "h-9 px-3 text-sm";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={full}
      aria-label={full ? "Enquiry list is full" : "Add to enquiry list"}
      className={`${base} ${sizes} ${
        full
          ? "bg-slate-100 text-slate-400"
          : added || inList
            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
            : "bg-accent text-white hover:bg-accent-dark"
      }`}
    >
      {added || inList ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {full ? "List full" : added ? "Added" : inList ? "In list" : "Add"}
    </button>
  );
}
