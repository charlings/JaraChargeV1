"use client";

import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

const inputClass =
  "border-line text-ink placeholder:text-slate/70 focus:border-blue focus:ring-blue/20 h-12 w-full rounded-control border bg-white px-4 text-[15px] outline-none transition focus:ring-4";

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
        <label htmlFor={id} className="text-sm font-semibold">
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
        className="text-slate hover:text-ink absolute inset-y-0 right-0 grid w-12 place-items-center"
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
      className="bg-navy hover:bg-blue rounded-control inline-flex h-12 w-full items-center justify-center gap-2 text-sm font-semibold tracking-wide text-white uppercase transition-colors disabled:opacity-70"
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
        "rounded-control px-4 py-3 text-sm",
        status === "error" ? "bg-red-50 text-red-700" : "text-navy bg-blue-50",
      )}
    >
      {message}
    </p>
  );
}
