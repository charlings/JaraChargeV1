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
        className="text-fg hover:bg-sunken -ml-2 grid size-10 place-items-center rounded-full"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
      >
        {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
      </button>

      {open && (
        <nav
          id="mobile-menu"
          className="border-hairline absolute inset-x-0 top-full z-40 h-[calc(100dvh-3.5rem)] overflow-y-auto border-b bg-white px-4 pt-2 pb-8"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <ul className="divide-hairline divide-y">
            <li>
              <Link href="/shop" className="block py-3.5 text-[17px] font-medium tracking-[-0.01em]">
                Shop all
              </Link>
            </li>
            <li>
              <Link href="/bundles" className="block py-3.5 text-[17px] font-medium tracking-[-0.01em]">
                Setups
              </Link>
            </li>
            <li>
              <Link href="/track" className="block py-3.5 text-[17px] font-medium tracking-[-0.01em]">
                Track order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="block py-3.5 text-[17px] font-medium tracking-[-0.01em]">
                Support
              </Link>
            </li>
          </ul>
          <p className="text-muted mt-6 mb-2 text-xs">Categories</p>
          <ul className="grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  className="bg-subtle hover:bg-sunken block rounded-lg px-3 py-3 text-sm"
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
