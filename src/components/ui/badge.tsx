import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Small labels. Status colours are separate from the accent and never used for anything else.
 * Each badge carries a dot plus text, so meaning never depends on colour alone.
 */
const tones = {
  neutral: { box: "text-muted bg-sunken", dot: "bg-muted/60" },
  accent: { box: "text-accent bg-accent-soft", dot: "bg-accent" },
  green: {
    box: "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-400/10",
    dot: "bg-emerald-500",
  },
  blue: { box: "text-sky-700 bg-sky-50 dark:text-sky-300 dark:bg-sky-400/10", dot: "bg-sky-500" },
  violet: {
    box: "text-violet-700 bg-violet-50 dark:text-violet-300 dark:bg-violet-400/10",
    dot: "bg-violet-500",
  },
  amber: { box: "text-amber-800 bg-amber-50 dark:text-amber-300 dark:bg-amber-400/10", dot: "bg-amber-500" },
  red: { box: "text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-400/10", dot: "bg-red-500" },
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({
  tone = "neutral",
  dot = true,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-md px-2 text-xs font-medium whitespace-nowrap",
        tones[tone].box,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", tones[tone].dot)} aria-hidden />}
      {children}
    </span>
  );
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "border-hairline bg-subtle text-muted inline-flex h-5 min-w-5 items-center justify-center rounded border px-1 font-mono text-[11px]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
