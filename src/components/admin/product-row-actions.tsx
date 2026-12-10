"use client";

import { Archive, Copy, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { duplicateProduct, setProductStatus } from "@/features/admin/actions/products";
import { ConfirmButton } from "./confirm-button";

export function ProductRowActions({ id, name, status }: { id: string; name: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        disabled={pending}
        title="Duplicate"
        aria-label={`Duplicate ${name}`}
        onClick={() =>
          start(async () => {
            const r = await duplicateProduct(id);
            if (!r.ok) return void toast.error(r.message);
            toast.success(r.message);
            if (r.data) router.push(`/admin/products/${r.data.id}`);
          })
        }
        className="hover:bg-offwhite text-slate hover:text-ink grid size-9 place-items-center rounded-md"
      >
        <Copy className="size-4" aria-hidden />
      </button>
      {status === "archived" ? (
        <button
          type="button"
          disabled={pending}
          title="Restore as draft"
          aria-label={`Restore ${name}`}
          onClick={() =>
            start(async () => {
              const r = await setProductStatus(id, "draft");
              if (r.ok) toast.success(r.message);
              else toast.error(r.message);
              router.refresh();
            })
          }
          className="hover:bg-offwhite text-slate hover:text-ink grid size-9 place-items-center rounded-md"
        >
          <RotateCcw className="size-4" aria-hidden />
        </button>
      ) : (
        <ConfirmButton
          label={`Archive ${name}`}
          variant="ghost"
          size="icon"
          title={`Archive ${name}?`}
          body="It disappears from the store but stays in your records and old orders. You can restore it later."
          confirmLabel="Archive"
          action={() => setProductStatus(id, "archived")}
          onDone={() => router.refresh()}
        >
          <Archive className="size-4" aria-hidden />
        </ConfirmButton>
      )}
    </div>
  );
}
