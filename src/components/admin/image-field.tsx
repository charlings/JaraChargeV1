"use client";

import { ImagePlus, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { toWebp, uploadImage } from "@/features/admin/images";
import { resolveImageUrl } from "@/features/catalog/types";
import { cn } from "@/lib/utils";
import { buttonClass } from "./ui";

/**
 * One photo stored as a path (category tile, combo background). Uploads straight away and
 * hands the storage path to the form; the form saves it with the rest.
 */
export function ImageField({
  value,
  onChange,
  folder,
  wide = false,
  label = "Photo",
}: {
  value: string | null;
  onChange: (path: string | null) => void;
  folder: string;
  wide?: boolean;
  label?: string;
}) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const url = resolveImageUrl(value);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const blob = await toWebp(file, { maxEdge: wide ? 2400 : 1600 });
      onChange(await uploadImage(folder, blob));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div
        className={cn(
          "border-hairline bg-sunken rounded-card relative overflow-hidden border",
          wide ? "aspect-[16/7]" : "aspect-square max-w-56",
        )}
      >
        {url ? (
          <Image
            src={url}
            alt=""
            fill
            sizes={wide ? "600px" : "224px"}
            quality={85}
            className="object-cover"
          />
        ) : (
          <div className="text-muted absolute inset-0 grid place-items-center text-sm">No photo yet</div>
        )}
        {busy && (
          <div className="bg-surface/70 absolute inset-0 grid place-items-center">
            <LoaderCircle className="text-fg size-6 animate-spin" aria-label="Uploading" />
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <label htmlFor={inputId} className={buttonClass("secondary", "sm", "cursor-pointer")}>
          <ImagePlus className="size-4" aria-hidden />
          {url ? `Replace ${label.toLowerCase()}` : `Upload ${label.toLowerCase()}`}
        </label>
        <input
          ref={fileRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={busy}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {url && (
          <button type="button" onClick={() => onChange(null)} className={buttonClass("ghost", "sm")}>
            <X className="size-4" aria-hidden /> Remove
          </button>
        )}
      </div>
    </div>
  );
}
