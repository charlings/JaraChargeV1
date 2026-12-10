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
      className="bg-night relative mt-14 text-white md:mt-20"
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
            className="hover:text-navy absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 backdrop-blur transition hover:bg-white sm:grid md:left-8"
            aria-label="Previous combo"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            className="hover:text-navy absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/10 backdrop-blur transition hover:bg-white sm:grid md:right-8"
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
                    "block h-1.5 rounded-full transition-all duration-300",
                    i === active ? "w-8 bg-white" : "w-3 bg-white/40 group-hover:bg-white/70",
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
      <div className="bg-night/55 absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(6_8_12/0.55)_0%,rgb(6_8_12/0.15)_60%,transparent_100%)]" />

      <div
        className={cn(
          "mx-auto flex max-w-2xl flex-col items-center text-center",
          active && "animate-[fade-up_700ms_ease-out_both]",
        )}
        inert={!active}
      >
        <p className="text-sm font-bold tracking-[0.08em] uppercase sm:text-base">
          {saving > 0 ? `Get the ${combo.name} combo and save` : `The ${combo.name} combo`}
        </p>
        <p className="text-amber mt-1 text-[3.4rem] leading-none font-extrabold tracking-[-0.02em] sm:text-[5.5rem]">
          {saving > 0 ? formatNaira(saving) : formatNaira(combo.price)}
        </p>

        <ul className="mt-7 flex flex-wrap justify-center gap-2.5 sm:gap-3" aria-label="In this combo">
          {tiles.map((item) => (
            <li
              key={item.name}
              className="text-navy flex w-[86px] flex-col items-center rounded-[10px] bg-white px-2 pt-2 pb-2.5 shadow-lg sm:w-[100px]"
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
              <span className="mt-1.5 line-clamp-2 text-[10px] leading-tight font-semibold sm:text-[11px]">
                {item.quantity > 1 ? `${item.quantity} × ` : ""}
                {shortName(item.name)}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">
          {combo.description}
        </p>
        <p className="mt-2 text-sm text-white/70">
          <span className="font-bold text-white">{formatNaira(combo.price)}</span> for the set
          {saving > 0 && <> instead of {formatNaira(combo.itemsTotal)}</>}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <AddToCartButton
            variant="full"
            label="Add combo to cart"
            className="text-navy hover:bg-blue w-auto bg-white px-7 hover:text-white"
            type="bundle"
            id={combo.id}
            slug={combo.slug}
            name={combo.name}
            imageUrl={tiles[0]?.imageUrl ?? null}
            price={combo.price}
          />
          <Link
            href={`/bundles/${combo.slug}`}
            className="rounded-control inline-flex h-12 items-center border border-white/40 px-7 text-[13px] font-bold tracking-[0.06em] uppercase transition-colors hover:border-white hover:bg-white/10"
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
