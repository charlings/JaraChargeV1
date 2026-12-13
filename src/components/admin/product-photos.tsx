"use client";

import { ArrowLeft, ArrowRight, ImagePlus, LoaderCircle, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  addProductImage,
  deleteProductImage,
  reorderImages,
  setPrimaryImage,
  updateImageAlt,
} from "@/features/admin/actions/images";
import { toWebp, uploadImage } from "@/features/admin/images";
import { cn } from "@/lib/utils";
import { Card } from "./ui";

export type PhotoRow = { id: string; url: string; alt: string; is_primary: boolean };

export function ProductPhotos({
  productId,
  productName,
  photos,
}: {
  productId: string;
  productName: string;
  photos: PhotoRow[];
}) {
  const router = useRouter();
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [pending, start] = useTransition();

  async function upload(files: FileList | File[]) {
    const list = Array.from(files).slice(0, Math.max(0, 12 - photos.length));
    if (list.length === 0) {
      toast.error("Up to 12 photos per product.");
      return;
    }
    setUploading(list.length);
    let added = 0;
    for (const file of list) {
      try {
        const blob = await toWebp(file);
        const path = await uploadImage(`products/${productId}`, blob);
        const result = await addProductImage(productId, path, productName);
        if (!result.ok) throw new Error(result.message);
        added++;
      } catch (e) {
        toast.error(`${file.name}: ${e instanceof Error ? e.message : "upload failed"}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
    if (added) toast.success(added === 1 ? "Photo added." : `${added} photos added.`);
    router.refresh();
  }

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) toast.error(r.message ?? "Something went wrong.");
      else if (r.message) toast.success(r.message);
      router.refresh();
    });

  const move = (index: number, by: -1 | 1) => {
    const ids = photos.map((p) => p.id);
    [ids[index], ids[index + by]] = [ids[index + by], ids[index]];
    run(() => reorderImages(productId, ids));
  };

  return (
    <Card
      title="Photos"
      description="Plain white background, at least 1200 px. The first photo with a star is the main one."
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) void upload(e.dataTransfer.files);
        }}
        className={cn("rounded-card transition-colors", dragging && "ring-accent bg-accent-soft ring-2")}
      >
        <ul className={cn("grid grid-cols-2 gap-4 sm:grid-cols-3", pending && "opacity-70")}>
          {photos.map((photo, i) => (
            <li key={photo.id} className="border-hairline rounded-card bg-surface overflow-hidden border">
              <div className="relative aspect-square bg-white">
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  sizes="240px"
                  quality={85}
                  className="object-contain p-3 mix-blend-multiply"
                />
                {photo.is_primary && (
                  <span className="bg-fg text-surface absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold">
                    <Star className="size-3 fill-current" aria-hidden /> Main
                  </span>
                )}
              </div>
              <div className="space-y-2 p-2.5">
                <AltInput
                  photo={photo}
                  index={i}
                  onSave={(alt) => run(() => updateImageAlt(photo.id, alt))}
                />
                <div className="flex items-center justify-between">
                  <div className="flex">
                    <IconButton
                      label={`Move photo ${i + 1} left`}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      <ArrowLeft className="size-4" aria-hidden />
                    </IconButton>
                    <IconButton
                      label={`Move photo ${i + 1} right`}
                      disabled={i === photos.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ArrowRight className="size-4" aria-hidden />
                    </IconButton>
                    <IconButton
                      label={`Make photo ${i + 1} the main photo`}
                      disabled={photo.is_primary}
                      onClick={() => run(() => setPrimaryImage(productId, photo.id))}
                    >
                      <Star className="size-4" aria-hidden />
                    </IconButton>
                  </div>
                  <IconButton
                    label={`Delete photo ${i + 1}`}
                    danger
                    onClick={() => {
                      if (window.confirm("Delete this photo? This can't be undone."))
                        run(() => deleteProductImage(productId, photo.id));
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}

          {Array.from({ length: uploading }).map((_, i) => (
            <li
              key={`up-${i}`}
              className="border-hairline rounded-card bg-sunken grid aspect-square place-items-center border"
            >
              <LoaderCircle className="text-fg size-6 animate-spin" aria-label="Uploading" />
            </li>
          ))}

          {photos.length + uploading < 12 && (
            <li>
              <label
                htmlFor={inputId}
                className="border-hairline text-muted hover:border-fg/40 hover:text-fg rounded-card flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed text-center text-sm font-semibold transition-colors"
              >
                <ImagePlus className="size-7" aria-hidden />
                Add photos
                <span className="text-xs font-normal">or drop them here</span>
              </label>
              <input
                ref={fileRef}
                id={inputId}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploading > 0}
                onChange={(e) => e.target.files && void upload(e.target.files)}
              />
            </li>
          )}
        </ul>
      </div>
    </Card>
  );
}

function AltInput({
  photo,
  index,
  onSave,
}: {
  photo: PhotoRow;
  index: number;
  onSave: (alt: string) => void;
}) {
  const [value, setValue] = useState(photo.alt);
  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        if (value.trim() !== photo.alt) onSave(value);
      }}
      aria-label={`Description of photo ${index + 1}`}
      placeholder="Describe the photo"
      maxLength={160}
      className="border-hairline focus:border-accent h-8 w-full rounded-md border px-2 text-xs outline-none"
    />
  );
}

function IconButton({
  label,
  danger,
  disabled,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "disabled:text-line grid size-8 place-items-center rounded-md",
        danger ? "text-muted hover:bg-red-50 hover:text-red-600" : "hover:bg-subtle",
      )}
    >
      {children}
    </button>
  );
}
