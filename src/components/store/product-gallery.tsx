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
      <div className="bg-stage relative aspect-square overflow-hidden rounded-[22px]">
        {current ? (
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-contain p-10 mix-blend-multiply drop-shadow-[0_24px_30px_rgb(15_27_43/0.2)] sm:p-16"
          />
        ) : (
          <span className="text-slate grid h-full place-items-center">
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
                  "bg-stage relative block aspect-square w-full overflow-hidden rounded-[12px] ring-2 transition",
                  i === active ? "ring-navy" : "hover:ring-line ring-transparent",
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
