import { unstable_cache } from "next/cache";
import type { Category, Company, HomepageAd, HomepageSettings, Product } from "./types";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-sorex";
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
const useEmulator = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1";

/**
 * Firestore reads are slow (400–2000 ms from the REST API) and the catalogue
 * changes only when staff edit it. Cache every query result in Next's data
 * cache so pages are served from disk instead of waiting on Google, and the
 * full route cache can render them statically.
 */
const DATA_TTL = 300;

const base = useEmulator
  ? `http://127.0.0.1:8080/v1/projects/${projectId}/databases/(default)/documents`
  : `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

type FsValue = Record<string, unknown>;

function decodeValue(value: FsValue | undefined): unknown {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("arrayValue" in value) {
    const v = value.arrayValue as { values?: FsValue[] };
    return (v.values ?? []).map(decodeValue);
  }
  if ("mapValue" in value) {
    const v = value.mapValue as { fields?: Record<string, FsValue> };
    return decodeFields(v.fields ?? {});
  }
  return null;
}

function decodeFields(fields: Record<string, FsValue>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(fields)) out[key] = decodeValue(val);
  return out;
}

type QueryDoc = { document?: { name: string; fields?: Record<string, FsValue> } };

async function runQuery(structuredQuery: unknown): Promise<Record<string, unknown>[]> {
  const url = `${base}:runQuery${apiKey ? `?key=${apiKey}` : ""}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ structuredQuery }),
      // Only reached on a cache miss; never hold a stale entry inside the fetch.
      cache: "no-store",
    });
  } catch (error) {
    // A dead network or DNS blip must not take the whole build down; an empty
    // result renders the empty states and the next revalidate fills it in.
    console.error("Firestore REST unreachable", (error as Error)?.message);
    return [];
  }
  if (!res.ok) {
    console.error("Firestore REST error", res.status, await res.text());
    return [];
  }
  const rows = (await res.json()) as QueryDoc[];
  return rows
    .filter((r) => r.document)
    .map((r) => {
      const doc = r.document!;
      return { id: doc.name.split("/").pop(), ...decodeFields(doc.fields ?? {}) };
    });
}

const equal = (field: string, value: string) => ({
  fieldFilter: {
    field: { fieldPath: field },
    op: "EQUAL",
    value: { stringValue: value },
  },
});

/** Single-document read. Returns null when the doc is missing or the net blips. */
async function fetchDoc(collection: string, id: string): Promise<Record<string, unknown> | null> {
  const url = `${base}/${collection}/${encodeURIComponent(id)}${apiKey ? `?key=${apiKey}` : ""}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const doc = (await res.json()) as { name: string; fields?: Record<string, FsValue> };
    return { id: doc.name.split("/").pop(), ...decodeFields(doc.fields ?? {}) };
  } catch (error) {
    console.error("Firestore doc unreachable", (error as Error)?.message);
    return null;
  }
}

function cleanText(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().slice(0, max);
  return trimmed.length > 0 ? trimmed : undefined;
}

export const getHomepageSettings = unstable_cache(
  async (): Promise<HomepageSettings> => {
    const doc = await fetchDoc("settings", "homepage");
    if (!doc) return {};
    const images = Array.isArray(doc.heroImages)
      ? (doc.heroImages as unknown[])
          .filter((u): u is string => typeof u === "string" && /^https?:\/\//i.test(u.trim()))
          .slice(0, 8)
      : [];
    const ads: HomepageAd[] = Array.isArray(doc.ads)
      ? (doc.ads as unknown[])
          .map((entry): HomepageAd | null => {
            const row = (entry ?? {}) as Record<string, unknown>;
            const src = typeof row.src === "string" ? row.src.trim() : "";
            if (!/^https?:\/\//i.test(src)) return null;
            const href = typeof row.href === "string" ? row.href.trim() : "";
            const alt = typeof row.alt === "string" ? row.alt.trim() : "";
            return {
              src,
              href: /^(\/|https?:\/\/)/i.test(href) ? href : undefined,
              alt: alt || undefined,
            };
          })
          .filter((ad): ad is HomepageAd => ad !== null)          .slice(0, 8)
      : [];
    return {
      headline: cleanText(doc.headline, 160),
      subcopy: cleanText(doc.subcopy, 400),
      heroCaption: cleanText(doc.heroCaption, 80),
      heroImages: images,
      ads,
    };
  },
  ["homepage-settings"],
  { revalidate: DATA_TTL, tags: ["homepage"] }
);

async function queryProductBySlug(slug: string): Promise<Product | null> {
  // The status filter must be part of the query itself: security rules evaluate
  // list results row by row, so an unfiltered slug lookup is rejected outright.
  const docs = await runQuery({
    from: [{ collectionId: "products" }],
    where: { compositeFilter: { op: "AND", filters: [equal("status", "published"), equal("slug", slug)] } },
    limit: 1,
  });
  const doc = docs[0];
  if (!doc || doc.status !== "published") return null;
  return doc as unknown as Product;
}

export const getProductBySlug = unstable_cache(queryProductBySlug, ["product-by-slug"], {
  revalidate: DATA_TTL,
  tags: ["products"],
});

export const getProductById = unstable_cache(
  async (id: string): Promise<Product | null> => {
    const docs = await runQuery({
      from: [{ collectionId: "products" }],
      where: {
        compositeFilter: {
          op: "AND",
          filters: [
            equal("status", "published"),
            {
              fieldFilter: {
                field: { fieldPath: "__name__" },
                op: "EQUAL",
                value: { referenceValue: `${base}/products/${id}` },
              },
            },
          ],
        },
      },
      limit: 1,
    });
    const doc = docs[0];
    if (!doc || doc.status !== "published") return null;
    return doc as unknown as Product;
  },
  ["product-by-id"],
  { revalidate: DATA_TTL, tags: ["products"] }
);

export const listProducts = unstable_cache(
  async (
    opts: { categoryId?: string; companyId?: string; q?: string; limit?: number; offset?: number } = {}
  ): Promise<Product[]> => {
    const limit = opts.limit ?? 24;
    const offset = opts.offset ?? 0;

    const filters = [equal("status", "published")];
    if (opts.categoryId) filters.push(equal("categoryId", opts.categoryId));

    // Supplier filtering happens in memory so we never depend on a
    // status+companyId+createdAt composite index.
    const clientFilter = Boolean(opts.q || opts.companyId);

    const docs = await runQuery({
      from: [{ collectionId: "products" }],
      where: { compositeFilter: { op: "AND", filters } },
      orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
      limit: clientFilter ? 300 : limit + 1,
      offset: clientFilter ? 0 : offset,
    });

    let products = docs as unknown as Product[];

    if (opts.companyId) {
      products = products.filter((p) => p.companyId === opts.companyId);
    }

    if (opts.q) {
      const tokens = opts.q.toLowerCase().split(/\s+/).filter(Boolean);
      products = products.filter((p) => {
        const hay = `${p.name} ${p.companyName} ${p.categoryName} ${(p.keywords || []).join(" ")}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      });
    }

    if (clientFilter) products = products.slice(offset, offset + limit);

    return products.slice(0, limit);
  },
  ["product-list"],
  { revalidate: DATA_TTL, tags: ["products"] }
);

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const docs = await runQuery({
      from: [{ collectionId: "categories" }],
      orderBy: [{ field: { fieldPath: "sortOrder" }, direction: "ASCENDING" }],
      limit: 100,
    });
    return (docs as unknown as Category[]).filter((c) => c.status !== "archived");
  },
  ["categories"],
  { revalidate: DATA_TTL, tags: ["categories"] }
);

export const getCompanies = unstable_cache(
  async (): Promise<Company[]> => {
    const docs = await runQuery({
      from: [{ collectionId: "companies" }],
      limit: 100,
    });
    return (docs as unknown as Company[]).filter((c) => c.status !== "archived");
  },
  ["companies"],
  { revalidate: DATA_TTL, tags: ["companies"] }
);

export const getAllPublishedProductSlugs = unstable_cache(
  async (): Promise<{ slug: string; updatedAt?: string }[]> => {
    const docs = await runQuery({
      from: [{ collectionId: "products" }],
      where: equal("status", "published"),
      orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
      limit: 500,
    });
    return (docs as unknown as Product[]).map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }));
  },
  ["product-slugs"],
  { revalidate: DATA_TTL, tags: ["products"] }
);
