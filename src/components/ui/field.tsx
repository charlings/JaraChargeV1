import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Form controls. 40px tall, hairline border, accent focus ring. Work on light and dark surfaces. */

export const controlClass =
  "block w-full rounded-control border border-hairline bg-surface px-3 text-sm text-fg outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted/70 hover:border-hairline-strong focus:border-accent focus:ring-[3px] focus:ring-accent/15 aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/15 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={cn(controlClass, "h-10", className)} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(controlClass, "resize-y py-2.5 leading-relaxed", className)} />;
}

const chevron =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E\")";

export function Select({ className, style, ...props }: ComponentProps<"select">) {
  return (
    <select
      {...props}
      style={{ backgroundImage: chevron, ...style }}
      className={cn(
        controlClass,
        "h-10 cursor-pointer appearance-none bg-[length:16px] bg-[right_0.65rem_center] bg-no-repeat pr-9",
        className,
      )}
    />
  );
}

/** Whole-naira amount with a ₦ prefix, set in the numbers font. Value is a plain digit string. */
export function NairaInput({ className, ...props }: Omit<ComponentProps<"input">, "type" | "inputMode">) {
  return (
    <div className="relative">
      <span className="text-muted pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm">
        ₦
      </span>
      <input
        {...props}
        type="text"
        inputMode="numeric"
        className={cn(controlClass, "num h-10 pl-7", className)}
      />
    </div>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-fg text-[13px] font-medium">
        {label} {optional && <span className="text-muted font-normal">(optional)</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && <p className="text-muted mt-1.5 text-xs leading-relaxed">{hint}</p>
      )}
    </div>
  );
}

/** Native checkbox in the accent colour. */
export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      {...props}
      className={cn(
        "border-hairline-strong accent-accent size-4 shrink-0 cursor-pointer rounded-[4px] disabled:cursor-not-allowed",
        className,
      )}
    />
  );
}

/** A checkbox that looks like a switch. Keeps native keyboard and form behaviour. */
export function Switch({ className, ...props }: Omit<ComponentProps<"input">, "type" | "role">) {
  return (
    <input
      type="checkbox"
      role="switch"
      {...props}
      className={cn(
        "bg-hairline-strong checked:bg-accent relative h-5 w-9 shrink-0 cursor-pointer appearance-none rounded-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        "before:absolute before:top-0.5 before:left-0.5 before:size-4 before:rounded-full before:bg-white before:transition-transform before:duration-150 checked:before:translate-x-4",
        className,
      )}
    />
  );
}
