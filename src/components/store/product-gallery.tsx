"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div>
      <div className="bg-subtle relative aspect-square overflow-hidden rounded-3xl">
        {current ? (
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-contain p-10 mix-blend-multiply sm:p-16"
          />
        ) : (
          <span className="text-muted grid h-full place-items-center">
            <ImageOff className="size-10" aria-hidden />
            <span className="sr-only">No photo yet</span>
          </span>
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3" aria-label="Product photos">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "bg-subtle relative block aspect-square w-full overflow-hidden rounded-xl ring-1 transition",
                  i === active ? "ring-fg" : "hover:ring-hairline-strong ring-transparent",
                )}
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="100px"
                  className="object-contain p-2 mix-blend-multiply"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
