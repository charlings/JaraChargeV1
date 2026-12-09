"use client";

/**
 * next/image loader. The browser loads images straight from their host, so nothing depends on
 * Next's image optimiser (and no paid image transforms).
 *  - Unsplash (placeholder photos): resized by Unsplash's own CDN.
 *  - Supabase Storage (real product photos): already resized to WebP on upload in the admin.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  const q = quality ?? 75;
  if (src.startsWith("https://images.unsplash.com/")) {
    // Unsplash's imgix CDN resizes on the fly; srcset asks for 2x widths on retina screens.
    return `${src}?w=${width}&q=${q}&auto=format&fit=max&dpr=1`;
  }
  const sep = src.includes("?") ? "&" : "?";
  return `${src}${sep}w=${width}`;
}
