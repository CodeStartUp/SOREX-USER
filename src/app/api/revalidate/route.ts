import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TAGS = new Set(["products", "categories", "companies", "homepage"]);

/**
 * Called by the admin panel after a catalogue write so the public site
 * drops its cached copy immediately instead of waiting for the TTL.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given =
    request.headers.get("x-revalidate-secret") || new URL(request.url).searchParams.get("secret");

  if (!secret || given !== secret) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { tags?: string[]; paths?: string[] };
  const tags = (body.tags ?? []).filter((t) => TAGS.has(t));
  const paths = (body.paths ?? []).filter((p) => typeof p === "string" && p.startsWith("/"));

  for (const tag of tags) revalidateTag(tag);
  for (const path of paths) revalidatePath(path);

  // Dynamic product routes need the page-type flag; otherwise the route cache
  // keeps serving the deleted/renamed slug until its own TTL expires.
  revalidatePath("/products/[slug]", "page");

  // Route-level content: home, catalogue, category index and sitemap always.
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, tags, paths });
}
