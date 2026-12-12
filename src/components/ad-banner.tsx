"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HomepageAd } from "@/lib/types";

const DWELL_MS = 5500;

/**
 * Promotional banner rail at the very top of the storefront. Slides are managed
 * from the admin homepage page (image + optional link). Autoplay pauses on
 * hover/focus, stops when the visitor prefers reduced motion, and a dead image
 * URL is skipped rather than left as a broken frame.
 */
export function AdBanner({ ads }: { ads: HomepageAd[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const count = ads.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    timer.current = setInterval(() => setIndex((i) => (i + 1) % count), DWELL_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [count, paused]);

  useEffect(() => {
    if (index > count - 1) setIndex(0);
  }, [count, index]);

  if (count === 0) return null;

  const go = (next: number) => setIndex(((next % count) + count) % count);

  return (
    <section aria-label="Advertisements" className="mx-auto mt-4 max-w-[1240px] px-4 lg:mt-5">
      <div
        className="group relative overflow-hidden rounded-tile bg-surface-muted"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
        >
          {ads.map((ad, i) => {
            const frame = (
              <div className="relative h-[168px] w-full overflow-hidden bg-surface-muted sm:h-[228px] lg:h-[300px]">
                {broken[i] ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-ink to-navy-soft text-white/60">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em]">SOREX</span>
                    <span className="text-sm">{ad.alt || "Advertisement"}</span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ad.src}
                    alt={ad.alt || `Advertisement ${i + 1}`}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="h-full w-full object-cover"
                    onError={() => setBroken((prev) => ({ ...prev, [i]: true }))}
                  />
                )}
              </div>
            );

            return (
              <div key={`${ad.src}-${i}`} className="w-full shrink-0">
                {ad.href ? (
                  /^https?:\/\//i.test(ad.href) ? (
                    <a href={ad.href} target="_blank" rel="noreferrer" aria-label={ad.alt || "Open advertisement"}>
                      {frame}
                    </a>
                  ) : (
                    <Link href={ad.href} aria-label={ad.alt || "Open advertisement"}>
                      {frame}
                    </Link>
                  )
                ) : (
                  frame
                )}
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous advertisement"
              className="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow-sm transition hover:bg-white sm:grid"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next advertisement"
              className="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink shadow-sm transition hover:bg-white sm:grid"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5">
              {ads.map((ad, i) => (
                <button
                  key={`dot-${ad.src}-${i}`}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Go to advertisement ${i + 1}`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? "w-5 bg-white" : "w-1.5 bg-white/60 hover:bg-white/85"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
