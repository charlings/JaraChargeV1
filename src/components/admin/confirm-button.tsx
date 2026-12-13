"use client";

import { useId, useRef, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/features/admin/action-result";
import { Button, type ButtonVariant } from "./ui";

/**
 * A button that asks before doing something hard to undo (archive, delete, remove).
 * Runs `action` after the person confirms and shows the result as a toast.
 */
export function ConfirmButton({
  label,
  title,
  body,
  confirmLabel,
  action,
  variant = "secondary",
  size = "sm",
  onDone,
  children,
}: {
  label: string;
  title: string;
  body: ReactNode;
  confirmLabel: string;
  action: () => Promise<ActionResult<unknown>>;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "icon";
  onDone?: () => void;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  // Unique per button, so several on one page (a list of rows) each label their own dialog.
  const titleId = useId();

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => ref.current?.showModal()}
        aria-label={children ? label : undefined}
      >
        {children ?? label}
      </Button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="rounded-card bg-surface m-auto w-[min(92vw,420px)] p-0 shadow-2xl"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="p-6">
          <h2 id={titleId} className="text-fg text-lg font-semibold">
            {title}
          </h2>
          <div className="text-muted mt-2 text-sm leading-relaxed">{body}</div>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => ref.current?.close()}>
              Cancel
            </Button>
            <Button
              variant={variant === "danger" || variant === "danger-ghost" ? "danger" : "primary"}
              pending={pending}
              onClick={() =>
                start(async () => {
                  const result = await action();
                  ref.current?.close();
                  if (result.ok) {
                    if (result.message) toast.success(result.message);
                    onDone?.();
                  } else {
                    toast.error(result.message);
                  }
                })
              }
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
