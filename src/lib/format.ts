import type { Product } from "./types";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatMinor(minor: number | null | undefined): string {
  if (minor == null) return "";
  return inr.format(minor / 100);
}

export function priceLabel(product: Pick<Product, "priceMinMinor" | "priceMaxMinor" | "priceOnRequest">): string {
  if (product.priceOnRequest || product.priceMinMinor == null) return "Ask for price";
  const min = product.priceMinMinor;
  const max = product.priceMaxMinor ?? min;
  if (min === max) return formatMinor(min);
  return `${formatMinor(min)} – ${formatMinor(max)}`;
}

export function formatDate(value: unknown): string {
  if (!value) return "—";
  const date =
    typeof value === "object" && value !== null && "seconds" in (value as object)
      ? new Date((value as { seconds: number }).seconds * 1000)
      : new Date(value as string);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function makeReference(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ENQ-${stamp}-${rand}`;
}
