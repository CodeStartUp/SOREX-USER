import type { Product } from "./types";

/**
 * Technical chips shown on the blueprint tile while real photos are missing.
 * Pulled from the product name first (highest signal), then the description,
 * then the keyword list so every card carries something concrete.
 */
const PATTERNS: RegExp[] = [
  /\b\d+(?:\.\d+)?\s?(?:HP|kW|W)\b/gi,
  /\b\d+(?:\.\d+)?\s?bar\b/gi,
  /\b\d+(?:\.\d+)?\s?m\s?head\b/gi,
  /\b\d+(?:\.\d+)?\s?rpm\b/gi,
  /\b\d+(?:\.\d+)?\s?V\b/g,
  /\b\d+:\d+\b/g,
  /\b\d+(?:\.\d+)?"/g,
  /\b\d{4}\b/g,
];

function scan(text: string, into: string[]) {
  for (const pattern of PATTERNS) {
    for (const match of text.match(pattern) ?? []) {
      const chip = match.replace(/\s+/g, " ").trim();
      if (!into.some((c) => c.toLowerCase() === chip.toLowerCase())) into.push(chip);
    }
  }
}

export function specChips(
  product: Pick<Product, "name" | "description" | "keywords">,
  limit = 3
): string[] {
  const chips: string[] = [];
  scan(product.name ?? "", chips);
  if (chips.length < limit) scan(product.description ?? "", chips);

  for (const keyword of product.keywords ?? []) {
    if (chips.length >= limit) break;
    const chip = String(keyword).trim();
    if (!chip) continue;
    if (!chips.some((c) => c.toLowerCase() === chip.toLowerCase())) chips.push(chip);
  }

  return chips.slice(0, limit);
}
