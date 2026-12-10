"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { CategorySummary } from "@/features/catalog/types";

export function MobileMenu({ categories }: { categories: Pick<CategorySummary, "slug" | "name">[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-control text-ink hover:bg-offwhite grid size-10 place-items-center"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>

      {open && (
        <nav
          id="mobile-menu"
          className="border-line absolute inset-x-0 top-full z-40 border-b bg-white px-4 pt-2 pb-6 shadow-lg"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <ul className="divide-line divide-y">
            <li>
              <Link href="/shop" className="block py-3 font-semibold">
                Shop all
              </Link>
            </li>
            <li>
              <Link href="/bundles" className="block py-3 font-semibold">
                Setups
              </Link>
            </li>
            <li>
              <Link href="/track" className="block py-3 font-semibold">
                Track order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="block py-3 font-semibold">
                Support
              </Link>
            </li>
          </ul>
          <p className="text-slate mt-5 mb-2 text-xs font-semibold tracking-wide uppercase">Categories</p>
          <ul className="grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="rounded-control bg-offwhite block px-3 py-2.5 text-sm"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
