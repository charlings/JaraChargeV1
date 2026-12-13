"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          setShow(window.scrollY > 900);
        });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      className={`fixed right-4 z-20 grid size-12 place-items-center rounded-full bg-[#0b0c10] text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.5)] transition-all duration-300 hover:bg-[#27272a] sm:right-6 sm:size-14 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ bottom: "calc(1.5rem + var(--buy-bar-height, 0px))" }}
    >
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
