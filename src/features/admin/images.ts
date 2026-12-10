"use client";

import { createClient } from "@/lib/supabase/client";

export const IMAGE_BUCKET = "product-images";
const MAX_EDGE = 1600;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

/**
 * Shrinks a photo in the browser to at most 1600 px on its long side (2400 for full-width banners)
 * and re-encodes it as WebP. Keeps uploads small (~150–400 KB) while staying sharp on retina screens.
 */
export async function toWebp(file: File, { maxEdge = MAX_EDGE, quality = 0.86 } = {}): Promise<Blob> {
  if (!ACCEPTED.includes(file.type)) throw new Error("Use a JPG, PNG or WebP photo.");
  if (file.size > 25 * 1024 * 1024) throw new Error("That photo is over 25 MB. Use a smaller one.");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  if (Math.max(bitmap.width, bitmap.height) < 800) {
    bitmap.close();
    throw new Error(
      "That photo is too small. Use one at least 800 px on its longest side so it stays sharp.",
    );
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't prepare photos. Try Chrome.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  if (!blob || blob.type !== "image/webp")
    throw new Error("This browser can't save WebP photos. Try Chrome.");
  return blob;
}

/**
 * Uploads a prepared photo to Storage under `folder/` and returns its storage path.
 * Storage rules only let the owner upload.
 */
export async function uploadImage(folder: string, blob: Blob): Promise<string> {
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await createClient()
    .storage.from(IMAGE_BUCKET)
    .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (error) {
    throw new Error(
      /row-level security|unauthori[sz]ed|403/i.test(error.message)
        ? "Only the owner can upload photos."
        : "Upload failed. Check your connection and try again.",
    );
  }
  return path;
}
