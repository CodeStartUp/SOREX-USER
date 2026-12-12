"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

export type HeroSlide = {
  src: string;
  alt: string;
  href?: string;
  label?: string;
  note?: string;
};

const ROTATE_MS = 5200;

/**
 * Hero media box: one frame that cross-fades through the supplied shots.
 * Staff pick the shots on the homepage settings screen; when they haven't,
 * the page feeds it real catalogue photography. Nothing is fabricated — an
 * empty list renders the pending tile instead of a stock image.
 */
export function HeroRotator({ slides, kicker }: { slides: HeroSlide[]; kicker?: string }) {
  const usable = slides.filter((s) => Boolean(s.src));
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const live = usable.map((slide, i) => ({ slide, i })).filter(({ i }) => !broken[i]);
  const count = live.length;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || reduced) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setIndex((n) => n + 1);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, reduced]);

  const active = count > 0 ? live[index % count].i : 0;

  function step(direction: 1 | -1) {
    if (count < 2) return;
    setIndex((n) => n + direction);
  }

  if (count === 0) {
    return (
      <aside className="mt-9 lg:mt-0" aria-label="Catalogue photography">
        <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-tile border border-dashed border-line bg-tile lg:aspect-[610/470] xl:aspect-auto xl:min-h-[440px]">
          <span className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
          <span
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-ink/[0.05]"
            aria-hidden
          />
          <span className="tick tick-tl" aria-hidden />
          <span className="tick tick-tr" aria-hidden />
          <span className="tick tick-bl" aria-hidden />
          <span className="tick tick-br" aria-hidden />
          <span className="relative flex flex-col items-center gap-2 px-6 text-center">
            <ImageOff className="h-7 w-7 text-navy/35" aria-hidden />
            <span className="font-display text-xl uppercase leading-none tracking-[0.02em] text-navy/55">
              Photography pending
            </span>
            <span className="max-w-[260px] text-[12px] leading-5 text-navy/45">
              Supplier images appear here the moment a product with photos is published.
            </span>
          </span>
        </div>
      </aside>
    );
  }

  const current = usable[active];

  return (
    <aside className="mt-9 lg:mt-0 xl:flex xl:h-full xl:flex-col" aria-label="Supplier catalogue photography">
      <div
        ref={boxRef}
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-tile border border-line bg-tile lg:aspect-[610/470] xl:aspect-auto xl:min-h-[440px] xl:flex-1"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        {usable.map((slide, i) =>
          broken[i] ? null : (
            <div
              key={`${slide.src}-${i}`}
              className={`absolute inset-0 transition-opacity duration-[900ms] ease-out ${
                i === active ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden={i !== active}
            >
              {slide.href ? (
                <Link href={slide.href} className="block h-full w-full" tabIndex={i === active ? 0 : -1}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    className="h-full w-full object-cover"
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    onError={() => setBroken((b) => ({ ...b, [i]: true }))}
                  />
                </Link>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="h-full w-full object-cover"
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  onError={() => setBroken((b) => ({ ...b, [i]: true }))}
                />
              )}
            </div>
          )
        )}

        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/75 via-ink/25 to-transparent" aria-hidden />

        <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/92 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink shadow-sm backdrop-blur">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          {kicker || "From the catalogue"}
        </span>

        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {current.label && (
              <p className="truncate font-display text-lg uppercase leading-tight text-white drop-shadow sm:text-xl">
                {current.label}
              </p>
            )}
            {current.note && <p className="mt-0.5 truncate text-[11px] text-white/75">{current.note}</p>}
          </div>

          {count > 1 && (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {count > 1 && (
          <div className="absolute inset-x-4 bottom-1.5 flex items-center gap-1.5">
            {live.map(({ i }, dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${dot + 1} of ${count}`}
                aria-current={i === active ? "true" : undefined}
                className={`h-1 rounded-full transition-all ${
                  i === active ? "w-6 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
