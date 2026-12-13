import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  text,
  action,
  icon,
  className,
}: {
  title: string;
  text?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn("border-hairline rounded-card border border-dashed px-6 py-14 text-center", className)}
    >
      {icon && <div className="text-muted mx-auto mb-4 flex justify-center [&_svg]:size-6">{icon}</div>}
      <p className="text-fg text-sm font-medium">{title}</p>
      {text && <p className="text-muted mx-auto mt-1 max-w-sm text-[13px]">{text}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("bg-sunken animate-pulse rounded-md", className)} />;
}

const noteTones = {
  neutral: "border-hairline bg-subtle text-fg",
  amber:
    "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200",
  red: "border-red-200 bg-red-50 text-red-900 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-200",
  accent: "border-accent/20 bg-accent-soft text-fg",
};

/** A short message inside a page: warnings, tips, results. */
export function Note({
  tone = "neutral",
  icon,
  children,
  className,
}: {
  tone?: keyof typeof noteTones;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-lg border px-3.5 py-3 text-[13px] leading-relaxed [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0",
        noteTones[tone],
        className,
      )}
    >
      {icon}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
