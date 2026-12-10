import type { Category, Company, Product } from "./types";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-sorex";
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
const useEmulator = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1";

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
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery }),
    cache: "no-store",
  });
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

export async function getProductBySlug(slug: string): Promise<Product | null> {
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

export async function getProductById(id: string): Promise<Product | null> {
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
}

export async function listProducts(opts: {
  categoryId?: string;
  q?: string;
  limit?: number;
  offset?: number;
} = {}): Promise<Product[]> {
  const limit = opts.limit ?? 24;
  const offset = opts.offset ?? 0;

  const filters = [equal("status", "published")];
  if (opts.categoryId) filters.push(equal("categoryId", opts.categoryId));

  const docs = await runQuery({
    from: [{ collectionId: "products" }],
    where: { compositeFilter: { op: "AND", filters } },
    orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
    limit: opts.q ? 300 : limit + 1,
    offset: opts.q ? 0 : offset,
  });

  let products = docs as unknown as Product[];

  if (opts.q) {
    const tokens = opts.q.toLowerCase().split(/\s+/).filter(Boolean);
    products = products.filter((p) => {
      const hay = `${p.name} ${p.companyName} ${p.categoryName} ${(p.keywords || []).join(" ")}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
    products = products.slice(offset, offset + limit);
  }

  return products.slice(0, limit);
}

export async function getCategories(): Promise<Category[]> {
  const docs = await runQuery({
    from: [{ collectionId: "categories" }],
    orderBy: [{ field: { fieldPath: "sortOrder" }, direction: "ASCENDING" }],
    limit: 100,
  });
  return (docs as unknown as Category[]).filter((c) => c.status !== "archived");
}

export async function getCompanies(): Promise<Company[]> {
  const docs = await runQuery({
    from: [{ collectionId: "companies" }],
    limit: 100,
  });
  return (docs as unknown as Company[]).filter((c) => c.status !== "archived");
}

export async function getAllPublishedProductSlugs(): Promise<{ slug: string; updatedAt?: string }[]> {
  const docs = await runQuery({
    from: [{ collectionId: "products" }],
    where: equal("status", "published"),
    orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
    limit: 500,
  });
  return (docs as unknown as Product[]).map((p) => ({ slug: p.slug }));
}
