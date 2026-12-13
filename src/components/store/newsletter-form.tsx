"use client";

import { useActionState, useEffect } from "react";
import { subscribeToNewsletter, type NewsletterState } from "@/features/newsletter/actions";
import { cn } from "@/lib/utils";

const initial: NewsletterState = { status: "idle", message: "" };

export function NewsletterForm({
  source = "footer",
  tone = "light",
  onSuccess,
  className,
}: {
  source?: "footer" | "popup";
  tone?: "light" | "dark";
  onSuccess?: () => void;
  className?: string;
}) {
  const [state, action, pending] = useActionState(subscribeToNewsletter, initial);

  useEffect(() => {
    if (state.status === "ok") onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={action} className={className} noValidate>
      <input type="hidden" name="source" value={source} />
      <label className="absolute -left-[9999px]" aria-hidden>
        Company
        <input type="text" name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Email address</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="Email address"
            aria-describedby={`${source}-newsletter-msg`}
            className={cn(
              "focus:border-accent focus:ring-accent/15 h-10 w-full rounded-lg border px-3.5 text-sm transition-[border-color,box-shadow] focus:ring-[3px] focus:outline-none",
              tone === "dark"
                ? "border-white/20 bg-white/5 text-white placeholder:text-white/50"
                : "border-hairline text-fg placeholder:text-muted/80 bg-white",
            )}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="bg-fg hover:bg-fg/85 h-10 shrink-0 rounded-lg px-4 text-sm font-medium text-white transition-colors disabled:opacity-60"
        >
          {pending ? "Signing up…" : "Sign up"}
        </button>
      </div>
      <p
        id={`${source}-newsletter-msg`}
        role="status"
        className={cn(
          "mt-2 min-h-5 text-xs",
          state.status === "error" ? "text-red-600" : tone === "dark" ? "text-white/70" : "text-ok",
        )}
      >
        {state.message}
      </p>
    </form>
  );
}
