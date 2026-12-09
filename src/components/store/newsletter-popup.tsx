"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cutouts } from "@/features/catalog/photos";
import { NewsletterForm } from "./newsletter-form";

const KEY = "jaracharge-newsletter-popup";
const DELAY_MS = 25_000;
const SNOOZE_DAYS = 14;

/**
 * Newsletter popup: appears once, 25 seconds into a visit, and not again for 14 days after
 * it's closed (or ever, after signing up). Never on checkout or order pages.
 */
export function NewsletterPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  const remember = useCallback((value: "subscribed" | number) => {
    try {
      localStorage.setItem(KEY, String(value));
    } catch {}
  }, []);

  useEffect(() => {
    if (/^\/(checkout|order|cart|track)/.test(pathname)) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    if (saved === "subscribed") return;
    if (saved && Date.now() - Number(saved) < SNOOZE_DAYS * 864e5) return;

    const id = window.setTimeout(() => {
      if (!document.querySelector("dialog[open]")) ref.current?.showModal();
    }, DELAY_MS);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const close = () => {
    remember(Date.now());
    ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      onCancel={() => remember(Date.now())}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-labelledby="newsletter-popup-title"
      className="text-ink m-auto w-[min(760px,calc(100vw-24px))] overflow-hidden rounded-[20px] bg-white p-0 shadow-2xl open:animate-[pop-in_260ms_ease-out]"
    >
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="bg-night relative hidden min-h-[360px] overflow-hidden md:block">
          <div className="bg-blue/25 absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
          <Image
            src={cutouts.heroHeadphones}
            alt=""
            fill
            sizes="320px"
            quality={92}
            className="object-contain p-10 drop-shadow-[0_24px_30px_rgb(0_0_0/0.7)]"
          />
        </div>
        <div className="relative p-7 sm:p-10">
          <button
            type="button"
            onClick={close}
            className="hover:bg-stage absolute top-3 right-3 grid size-9 place-items-center rounded-full"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden />
          </button>
          <p className="text-blue text-xs font-bold tracking-[0.14em] uppercase">The JaraCharge list</p>
          <h2
            id="newsletter-popup-title"
            className="text-navy mt-3 text-[1.7rem] leading-tight font-extrabold uppercase"
          >
            Be first to know when stock lands.
          </h2>
          <p className="text-slate mt-3 text-sm leading-relaxed">
            New arrivals, restocks of popular items and practical setup tips for remote work. No spam,
            unsubscribe any time.
          </p>
          <NewsletterForm
            source="popup"
            className="mt-6"
            onSuccess={() => {
              remember("subscribed");
              window.setTimeout(() => ref.current?.close(), 1800);
            }}
          />
          <button
            type="button"
            onClick={close}
            className="text-slate mt-1 text-xs underline-offset-4 hover:underline"
          >
            No thanks
          </button>
        </div>
      </div>
    </dialog>
  );
}
