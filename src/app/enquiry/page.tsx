"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Minus,
  Plus,
  Store,
  Trash2,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { useEnquiry } from "@/components/enquiry-provider";
import type { Product } from "@/lib/types";
import { initials, makeReference, priceLabel } from "@/lib/format";

type Result = { reference: string; suppliers: number } | null;

export default function EnquiryPage() {
  const { items, ready, remove, setQty, setNote, clear } = useEnquiry();
  const [live, setLive] = useState<Record<string, Product | null>>({});
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result>(null);

  const idsKey = items.map((i) => i.productId).join(",");

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      const entries = await Promise.all(
        items.map(async (it) => {
          try {
            const snap = await getDoc(doc(db, "products", it.productId));
            if (snap.exists() && snap.data().status === "published") {
              return { id: it.productId, product: { id: snap.id, ...snap.data() } as Product, gone: false };
            }
            return { id: it.productId, product: null, gone: true };
          } catch {
            return { id: it.productId, product: null, gone: false };
          }
        })
      );
      if (!cancelled) {
        // Deleted or unpublished products drop out of the shortlist entirely.
        for (const entry of entries) {
          if (entry.gone) {
            for (const it of items) {
              if (it.productId === entry.id) remove(it.key);
            }
          }
        }
        setLive(Object.fromEntries(entries.map((e) => [e.id, e.product])));
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, idsKey]);

  const liveItems = useMemo(
    () =>
      items.flatMap((it) => {
        const p = live[it.productId];
        if (!p) return [];
        return [
          {
            key: it.key,
            productId: p.id,
            slug: p.slug,
            name: p.name,
            companyId: p.companyId,
            companyName: p.companyName,
            priceMinMinor: p.priceMinMinor,
            priceMaxMinor: p.priceMaxMinor,
            priceOnRequest: !!p.priceOnRequest,
            unit: p.unit || "piece",
            qty: it.qty,
            note: it.note || "",
            // Firestore rejects undefined, so the key only exists when picked.
            ...(it.variants && Object.keys(it.variants).length > 0 ? { variants: it.variants } : {}),
          },
        ];
      }),
    [items, live]
  );

  const suppliers = new Set(liveItems.map((i) => i.companyId)).size;
  const missingCount = items.length - liveItems.length;

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[+]?[\d\s-]{7,18}$/.test(form.phone.trim())) return setError("Please enter a valid phone number.");
    if (liveItems.length === 0) return setError("Your enquiry list has no available products.");

    setSubmitting(true);
    try {
      const groupId = `G-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
      const reference = makeReference();
      const groups = new Map<string, typeof liveItems>();
      for (const item of liveItems) {
        const list = groups.get(item.companyId) ?? [];
        list.push(item);
        groups.set(item.companyId, list);
      }

      const writes = Array.from(groups.entries()).map(([companyId, groupItems]) =>
        addDoc(collection(db, "enquiries"), {
          groupId,
          reference,
          companyId,
          companyName: groupItems[0].companyName,
          contact: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            city: form.city.trim(),
          },
          message: form.message.trim(),
          items: groupItems,
          itemCount: groupItems.length,
          productIds: groupItems.map((i) => i.productId),
          status: "new",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );

      await Promise.all(writes);
      clear();
      setResult({ reference, suppliers: groups.size });
    } catch (err) {
      console.error(err);
      setError("Could not send the enquiry. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return null;

  if (result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="rounded-panel border border-emerald-200 bg-white p-8 text-center card-shadow">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h1 className="mt-5 font-display text-[28px] uppercase leading-[1.1] text-ink">Enquiry sent</h1>
          <p className="mt-2 text-sm text-muted">
            Your request was shared with {result.suppliers} {result.suppliers === 1 ? "supplier" : "suppliers"}.
            They will contact you on the phone number you provided.
          </p>
          <div className="mx-auto mt-5 w-fit rounded-tile bg-panel px-6 py-3">
            <p className="text-[11px] uppercase tracking-wider text-muted">Reference</p>
            <p className="text-lg font-black tracking-wide text-navy">{result.reference}</p>
          </div>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Link href="/products" className="rounded-control bg-ink px-6 py-2.5 text-sm font-medium text-white transition hover:bg-accent">
              Continue browsing
            </Link>
            <button
              onClick={() => setResult(null)}
              className="rounded-control border border-line-strong px-6 py-2.5 text-sm font-medium text-ink transition hover:bg-panel"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-[32px] uppercase leading-[1.05] tracking-[-0.01em] text-ink sm:text-[40px]">Your enquiry list</h1>
      <p className="mt-1 text-sm text-muted">
        Review your products, set quantities, then send one enquiry. Suppliers contact you directly.
      </p>

      {items.length === 0 ? (
        <div className="mt-8 rounded-panel border border-dashed border-line bg-white p-16 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-navy/30" />
          <h2 className="mt-4 text-lg font-bold text-navy">Your enquiry list is empty</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Browse products and press <strong>Add</strong> to shortlist them. You can send one enquiry for
            multiple products and suppliers.
          </p>
          <Link href="/products" className="mt-6 inline-block rounded-control bg-accent px-6 py-2.5 text-sm font-medium text-white hover:bg-accent-dark">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section>
            <div className="overflow-hidden rounded-panel border border-line bg-white">
              {items.map((it) => {
                const p = live[it.productId];
                const unavailable = !loading && !p;
                return (
                  <div key={it.key} className={`flex gap-3 border-b border-line p-3 last:border-0 sm:gap-4 sm:p-4 ${unavailable ? "opacity-60" : ""}`}>
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-tile bg-tile sm:h-20 sm:w-20">
                      <Thumb product={p} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs text-muted">{p?.companyName || "Unavailable product"}</p>
                          <p className="truncate text-sm font-semibold text-navy">{p?.name || it.slug}</p>
                          {it.variants && Object.keys(it.variants).length > 0 && (
                            <p className="truncate text-[11px] text-muted">
                              {Object.entries(it.variants)
                                .map(([name, value]) => `${name}: ${value}`)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => remove(it.key)}
                          className="rounded-md p-1.5 text-muted transition hover:bg-red-50 hover:text-accent"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {unavailable ? (
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" /> No longer available — remove this item.
                        </p>
                      ) : (
                        <>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm font-bold text-accent tabular-nums">{p ? priceLabel(p) : "…"}</p>
                            <div className="flex items-center rounded-control border border-line">
                              <button
                                type="button"
                                onClick={() => setQty(it.key, it.qty - 1)}
                                className="flex h-8 w-8 items-center justify-center text-navy hover:bg-surface"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={it.qty}
                                onChange={(e) => setQty(it.key, Number(e.target.value) || 1)}
                                className="h-8 w-12 border-x border-line text-center text-sm font-semibold outline-none"
                                aria-label="Quantity"
                              />
                              <button
                                type="button"
                                onClick={() => setQty(it.key, it.qty + 1)}
                                className="flex h-8 w-8 items-center justify-center text-navy hover:bg-surface"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <input
                            value={it.note || ""}
                            onChange={(e) => setNote(it.key, e.target.value)}
                            placeholder="Note for the supplier (optional)"
                            maxLength={200}
                            className="mt-2 h-8 w-full rounded-md border border-line bg-surface px-2 text-xs outline-none focus:border-navy focus:bg-white"
                          />
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>{items.length} of 20 items</span>
              <button onClick={clear} className="font-semibold text-accent hover:underline">
                Clear list
              </button>
            </div>
          </section>

          <aside>
            <form onSubmit={submit} className="rounded-panel border border-line bg-white p-5 card-shadow lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-navy">Send enquiry</h2>
              <p className="mt-1 text-xs text-muted">
                {liveItems.length} {liveItems.length === 1 ? "product" : "products"} · {suppliers}{" "}
                {suppliers === 1 ? "supplier" : "suppliers"}
              </p>

              {missingCount > 0 && (
                <p className="mt-3 flex items-center gap-2 rounded-tile bg-amber-50 p-2.5 text-xs text-amber-800">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {missingCount} item(s) unavailable and will not be sent.
                </p>
              )}

              <div className="mt-4 space-y-3">
                <Field label="Name *">
                  <input required value={form.name} onChange={(e) => update("name", e.target.value)} className={inputCls} placeholder="Your full name" />
                </Field>
                <Field label="Phone *">
                  <input required value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputCls} placeholder="+91 98765 43210" inputMode="tel" />
                </Field>
                <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
                  <Field label="Email">
                    <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputCls} placeholder="you@company.com" />
                  </Field>
                  <Field label="City">
                    <input value={form.city} onChange={(e) => update("city", e.target.value)} className={inputCls} placeholder="City" />
                  </Field>
                </div>
                <Field label="Message">
                  <textarea
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    rows={3}
                    maxLength={2000}
                    className={`${inputCls} h-auto py-2`}
                    placeholder="Quantity, delivery location, specifications…"
                  />
                </Field>
              </div>

              {error && <p className="mt-3 rounded-tile bg-red-50 p-2.5 text-xs font-medium text-accent">{error}</p>}

              <button
                type="submit"
                disabled={submitting || liveItems.length === 0}
                className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-control bg-accent text-sm font-medium text-white transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-panel disabled:text-faint"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}
                {submitting ? "Sending…" : `Send enquiry to ${suppliers || 0} supplier(s)`}
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
                Prices shown are indicative. Suppliers confirm the final quote. No payment is collected.
              </p>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}

const inputCls =
  "h-11 w-full rounded-tile border border-line bg-panel px-3 text-base outline-none transition focus:border-ink focus:bg-white sm:text-sm";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
    </label>
  );
}

/** 80px list thumbnail; falls back to initials if the host drops the photo. */
function Thumb({ product }: { product?: Product | null }) {
  const [broken, setBroken] = useState(false);
  const src = product?.images?.[0];

  if (!product || !src || broken) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-100 to-slate-100 text-sm font-black text-navy/30">
        {product ? initials(product.name) : "—"}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={product.name}
      fill
      sizes="80px"
      className="object-cover"
      onError={() => setBroken(true)}
    />
  );
}
