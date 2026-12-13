"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BundleSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";
import { AddToCartButton } from "./add-to-cart-button";

const AUTOPLAY_MS = 7000;

/**
 * Full-width combo deals carousel: each combo has its own background photo and its own
 * words, which change as you swipe, scroll or tap the arrows. Autoplays (paused while you
 * hover, focus or have "reduce motion" on).
 */
export function ComboCarousel({ combos }: { combos: BundleSummary[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const next = (i + combos.length) % combos.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [combos.length],
  );

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(Math.round(el.scrollLeft / el.clientWidth)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (paused || combos.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") goTo(active + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [active, paused, goTo, combos.length]);

  if (combos.length === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Combo deals"
      className="relative mt-20 bg-[#0b0c10] text-white md:mt-28"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={track}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden"
      >
        {combos.map((combo, i) => (
          <ComboSlide key={combo.id} combo={combo} index={i} total={combos.length} active={i === active} />
        ))}
      </div>

      {combos.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            className="absolute top-1/2 left-3 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md transition-colors hover:bg-white/20 sm:grid md:left-8"
            aria-label="Previous combo"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            className="absolute top-1/2 right-3 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md transition-colors hover:bg-white/20 sm:grid md:right-8"
            aria-label="Next combo"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-0.5">
            {combos.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show ${c.name}`}
                aria-current={i === active}
                className="group grid h-6 min-w-6 place-items-center px-1"
              >
                <span
                  className={cn(
                    "block h-[3px] rounded-full transition-all duration-300",
                    i === active ? "w-10 bg-white" : "w-5 bg-white/25 group-hover:bg-white/50",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function ComboSlide({
  combo,
  index,
  total,
  active,
}: {
  combo: BundleSummary;
  index: number;
  total: number;
  active: boolean;
}) {
  const saving = combo.itemsTotal - combo.price;
  const tiles = combo.items.slice(0, 4);

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${combo.name}`}
      aria-hidden={!active}
      className="relative isolate flex min-h-[620px] w-full shrink-0 snap-center items-center justify-center overflow-hidden px-6 py-20 md:min-h-[640px]"
    >
      {combo.imageUrl && (
        <Image
          src={combo.imageUrl}
          alt=""
          fill
          sizes="100vw"
          quality={85}
          loading={index === 0 ? "eager" : "lazy"}
          className={cn(
            "-z-20 object-cover transition-transform duration-[2500ms] ease-out",
            active ? "scale-100" : "scale-[1.06]",
          )}
        />
      )}
      <div className="absolute inset-0 -z-10 bg-[#0b0c10]/60" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(6_8_12/0.55)_0%,rgb(6_8_12/0.15)_60%,transparent_100%)]" />

      <div
        className={cn(
          "mx-auto flex max-w-2xl flex-col items-center text-center",
          active && "animate-[fade-up_700ms_ease-out_both]",
        )}
        inert={!active}
      >
        <p className="text-[15px] text-white/75 sm:text-[17px]">
          {saving > 0 ? `Get the ${combo.name} combo and save` : `The ${combo.name} combo`}
        </p>
        <p className="num mt-2 text-[3.2rem] leading-none font-medium tracking-[-0.04em] sm:text-[5rem]">
          {saving > 0 ? formatNaira(saving) : formatNaira(combo.price)}
        </p>

        <ul className="mt-7 flex flex-wrap justify-center gap-2.5 sm:gap-3" aria-label="In this combo">
          {tiles.map((item) => (
            <li
              key={item.name}
              className="flex w-[86px] flex-col items-center rounded-xl bg-white px-2 pt-2 pb-2.5 text-[#09090b] sm:w-[100px]"
            >
              <span className="relative block size-14 sm:size-16">
                {item.imageUrl && (
                  <Image
                    src={item.imageUrl}
                    alt=""
                    fill
                    sizes="64px"
                    quality={92}
                    className="object-contain"
                  />
                )}
              </span>
              <span className="mt-1.5 line-clamp-2 text-[10px] leading-tight font-medium sm:text-[11px]">
                {item.quantity > 1 ? `${item.quantity} × ` : ""}
                {shortName(item.name)}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-white/75 sm:text-[17px]">
          {combo.description}
        </p>
        <p className="mt-2 text-sm text-white/70">
          <span className="num text-white">{formatNaira(combo.price)}</span> for the set
          {saving > 0 && (
            <>
              {" "}
              instead of <span className="num">{formatNaira(combo.itemsTotal)}</span>
            </>
          )}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <AddToCartButton
            variant="full"
            label="Add combo to cart"
            className="w-auto bg-white px-6 text-[#09090b] hover:bg-white/90"
            type="bundle"
            id={combo.id}
            slug={combo.slug}
            name={combo.name}
            imageUrl={tiles[0]?.imageUrl ?? null}
            price={combo.price}
          />
          <Link
            href={`/bundles/${combo.slug}`}
            className="inline-flex h-12 items-center rounded-lg border border-white/25 px-6 text-sm font-medium transition-colors hover:border-white/60 hover:bg-white/5"
          >
            View details
          </Link>
        </div>
      </div>
    </div>
  );
}

const FILLER = new Set([
  "adjustable",
  "aluminium",
  "compact",
  "ergonomic",
  "professional",
  "portable",
  "wireless",
  "wired",
  "over-ear",
  "combo",
  "mah",
]);

/**
 * Short labels for the small item tiles:
 * "Adjustable Aluminium Laptop Stand" → "Laptop Stand", "1080p Webcam with Microphone" → "1080p Webcam",
 * "Wireless Keyboard and Mouse Combo" → "Keyboard & Mouse", "20,000 mAh Laptop Power Bank (65 W)" → "Laptop Power Bank".
 */
function shortName(name: string): string {
  const base = name
    .split(/ for | with /)[0]
    .replace(/\(.*?\)/g, "")
    .replace(/ and /g, " & ");
  const words = base.split(/\s+/).filter((w) => w && !FILLER.has(w.toLowerCase()) && !/^[\d,]+$/.test(w));
  return words.join(" ") || name;
}
