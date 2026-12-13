"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";

/** An admin page failed to load. Shown inside the admin layout, so the menu still works. */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <div className="border-hairline rounded-card bg-surface border px-6 py-14 text-center">
      <h1 className="text-fg text-lg font-semibold">This page couldn&apos;t load</h1>
      <p className="text-muted mx-auto mt-1 max-w-md text-sm">
        Nothing was changed. Try again; if it keeps happening, check that Supabase is up
        (supabase.com/dashboard) and that the project isn&apos;t paused.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-control bg-accent text-accent-fg hover:bg-accent-hover mt-6 inline-flex h-10 items-center gap-2 px-4 text-sm font-medium"
      >
        <RotateCw className="size-4" aria-hidden /> Try again
      </button>
      {digest && <p className="text-muted mt-6 text-xs">Error code (for Vercel logs): {digest}</p>}
    </div>
  );
}
