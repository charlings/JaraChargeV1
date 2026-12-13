"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  id: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  /** Text colour that reads on the artwork. */
  tone: "light" | "dark";
  alt: string;
};

const AUTOPLAY_MS = 7000;
const WIDE = [1280, 1920, 2560];
const TALL = [720, 1080];
const src = (id: string, kind: "wide" | "tall", w: number) => `/banners/hero-${id}-${kind}-${w}.webp`;
const srcSet = (id: string, kind: "wide" | "tall", widths: number[]) =>
  widths.map((w) => `${src(id, kind, w)} ${w}w`).join(", ");

/**
 * Home page hero: four art-directed banners that cross-fade. Phones get a tall version of each
 * picture with the words on top. Autoplays, but stops on hover, keyboard focus, a hidden tab,
 * or "reduce motion".
 */
export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const touch = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || still || n < 2) return;
    const id = window.setTimeout(() => {
      if (document.visibilityState === "visible") go(active + 1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [active, paused, still, go, n]);

  const tone = slides[active]?.tone ?? "dark";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative isolate overflow-hidden bg-[#0b0c10]"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      <div className="relative aspect-[2/3] max-h-[calc(100svh-5.5rem)] min-h-[34rem] w-full sm:aspect-[4/5] lg:aspect-auto lg:h-[clamp(520px,44vw,700px)] lg:max-h-none lg:min-h-0">
        {slides.map((s, i) => (
          <Slide key={s.id} slide={s} index={i} total={n} active={i === active} />
        ))}
      </div>

      {n > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 lg:bottom-8">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-6">
            <div className="pointer-events-auto flex gap-1.5" role="group" aria-label="Choose a slide">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show slide ${i + 1}: ${s.title}`}
                  aria-current={i === active}
                  className="grid h-6 place-items-center"
                >
                  <span
                    className={cn(
                      "relative block h-[3px] overflow-hidden rounded-full transition-[width] duration-300",
                      i === active ? "w-10" : "w-5",
                      tone === "light" ? "bg-white/25" : "bg-black/15",
                    )}
                  >
                    {i === active && (
                      <span
                        key={`${active}-${paused}-${still}`}
                        className={cn(
                          "absolute inset-y-0 left-0 rounded-full",
                          tone === "light" ? "bg-white" : "bg-[#09090b]",
                          paused || still ? "w-full" : "animate-[hero-progress_linear_forwards]",
                        )}
                        style={paused || still ? undefined : { animationDuration: `${AUTOPLAY_MS}ms` }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="pointer-events-auto hidden gap-2 lg:flex">
              {[
                { label: "Previous slide", icon: ChevronLeft, to: active - 1 },
                { label: "Next slide", icon: ChevronRight, to: active + 1 },
              ].map(({ label, icon: Icon, to }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => go(to)}
                  aria-label={label}
                  className={cn(
                    "grid size-10 place-items-center rounded-full border backdrop-blur-md transition-colors",
                    tone === "light"
                      ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                      : "border-black/10 bg-white/60 text-[#09090b] hover:bg-white",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Slide({
  slide,
  index,
  total,
  active,
}: {
  slide: HeroSlide;
  index: number;
  total: number;
  active: boolean;
}) {
  const light = slide.tone === "light";
  const first = index === 0;
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      aria-hidden={!active}
      inert={!active}
      className={cn(
        "absolute inset-0 transition-opacity duration-700 ease-out",
        active ? "z-10 opacity-100" : "z-0 opacity-0",
      )}
    >
      <picture>
        <source media="(min-width: 1024px)" srcSet={srcSet(slide.id, "wide", WIDE)} sizes="100vw" />
        <img
          src={src(slide.id, "tall", 1080)}
          srcSet={srcSet(slide.id, "tall", TALL)}
          sizes="100vw"
          alt={slide.alt}
          fetchPriority={first ? "high" : "low"}
          loading={first ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 size-full object-cover object-bottom lg:object-[70%_50%]"
        />
      </picture>

      <div className="relative mx-auto flex h-full max-w-7xl flex-col px-5 pt-10 sm:px-8 sm:pt-14 lg:justify-center lg:px-6 lg:pt-0">
        <div
          className={cn(
            "max-w-[34rem]",
            active && "motion-safe:animate-[fade-up_800ms_cubic-bezier(0.2,0.7,0.2,1)_both]",
          )}
        >
          {first ? (
            <h1 className={heading(light)}>{slide.title}</h1>
          ) : (
            <h2 className={heading(light)}>{slide.title}</h2>
          )}
          <p
            className={cn(
              "mt-3 max-w-md text-[15px] leading-relaxed lg:mt-4 lg:text-[17px]",
              light ? "text-white/70" : "text-[#3f4654]",
            )}
          >
            {slide.text}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 lg:mt-8">
            <Link href={slide.cta.href} className={buttonClass("primary", "lg", "px-6")}>
              {slide.cta.label}
            </Link>
            <Link
              href="/shop"
              className={cn(
                "text-[15px] underline-offset-4 hover:underline",
                light ? "text-white/85" : "text-[#09090b]",
              )}
            >
              Browse everything
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const heading = (light: boolean) =>
  cn(
    "text-[2rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance min-[400px]:text-[2.25rem] sm:text-5xl lg:text-[3.6rem]",
    light ? "text-white" : "text-[#09090b]",
  );
