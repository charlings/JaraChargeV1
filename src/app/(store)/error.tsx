"use client";

import Link from "next/link";
import { useEffect } from "react";
import { MessageCircle, RotateCw } from "lucide-react";
import { supportHref } from "@/lib/support";

/** Something on a store page failed. The header, footer and cart still work around it. */
export default function StoreError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const href = supportHref();

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:py-28">
      <h1 className="text-fg text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em]">
        This page didn&apos;t load
      </h1>
      <p className="text-muted mt-3">
        It&apos;s on our side, not yours. Try again in a moment. If you were placing an order, your cart is
        still saved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="bg-accent hover:bg-accent-hover inline-flex h-12 items-center gap-2 rounded-lg px-6 text-sm font-medium text-white"
        >
          <RotateCw className="size-4" aria-hidden /> Try again
        </button>
        <Link
          href={href}
          className="border-hairline text-fg hover:bg-subtle inline-flex h-12 items-center gap-2 rounded-lg border px-6 text-sm font-medium"
        >
          <MessageCircle className="size-4" aria-hidden /> Order on WhatsApp instead
        </Link>
      </div>
      {error instanceof Error && "digest" in error && typeof error.digest === "string" && (
        <p className="text-muted mt-8 text-xs">Error code: {error.digest}</p>
      )}
    </div>
  );
}
