"use client";

import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

const inputClass =
  "border-hairline text-fg placeholder:text-muted/70 hover:border-hairline-strong focus:border-accent focus:ring-accent/15 h-11 w-full rounded-control border bg-surface px-3.5 text-[15px] outline-none transition-[border-color,box-shadow] focus:ring-[3px]";

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-fg text-[13px] font-medium">
          {label}
        </label>
        {hint}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function TextInput(props: ComponentProps<"input">) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function PasswordInput(props: Omit<ComponentProps<"input">, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <span className="relative block">
      <input
        {...props}
        type={shown ? "text" : "password"}
        className={cn(inputClass, "pr-12", props.className)}
      />
      <button
        type="button"
        onClick={() => setShown((v) => !v)}
        className="text-muted hover:text-fg absolute inset-y-0 right-0 grid w-11 place-items-center"
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
      >
        {shown ? <EyeOff className="size-[18px]" aria-hidden /> : <Eye className="size-[18px]" aria-hidden />}
      </button>
    </span>
  );
}

export function SubmitButton({ children, pendingLabel }: { children: ReactNode; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-accent text-accent-fg hover:bg-accent-hover rounded-control inline-flex h-11 w-full items-center justify-center gap-2 text-sm font-medium transition-colors disabled:opacity-70"
    >
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormMessage({ status, message }: { status: "idle" | "ok" | "error"; message: string }) {
  if (status === "idle" || !message) return null;
  return (
    <p
      role={status === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-3.5 py-3 text-[13px]",
        status === "error"
          ? "border-red-200 bg-red-50 text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200"
          : "border-accent/20 bg-accent-soft text-fg",
      )}
    >
      {message}
    </p>
  );
}
