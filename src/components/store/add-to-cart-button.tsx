"use client";

import { Plus } from "lucide-react";
import { useCart, useCartUI, type CartItemType } from "@/features/cart/store";
import { cn } from "@/lib/utils";

type Props = {
  type: CartItemType;
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  price: number;
  quantity?: number;
  maxQuantity?: number;
  disabled?: boolean;
  variant?: "icon" | "full";
  label?: string;
  className?: string;
  /** Called after adding, e.g. to close a quick-view popup. */
  onAdded?: () => void;
};

export function AddToCartButton({
  variant = "icon",
  disabled,
  className,
  label,
  quantity = 1,
  onAdded,
  ...item
}: Props) {
  const add = useCart((s) => s.add);
  const openDrawer = useCartUI((s) => s.openDrawer);

  function onClick() {
    add({
      type: item.type,
      id: item.id,
      slug: item.slug,
      name: item.name,
      imageUrl: item.imageUrl,
      unitPrice: item.price,
      maxQuantity: item.maxQuantity,
      quantity,
    });
    onAdded?.();
    openDrawer();
  }

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          "rounded-control bg-navy hover:bg-blue disabled:bg-line disabled:text-slate inline-flex h-12 w-full items-center justify-center gap-2 px-5 text-[13px] font-bold tracking-[0.06em] text-white uppercase transition-colors",
          className,
        )}
      >
        {disabled ? "Out of stock" : (label ?? "Add to cart")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={disabled ? `${item.name} is out of stock` : `Add ${item.name} to cart`}
      className={cn(
        "bg-navy hover:bg-blue disabled:bg-line disabled:text-slate grid size-10 shrink-0 place-items-center rounded-full text-white transition-colors",
        className,
      )}
    >
      <Plus className="size-5" aria-hidden />
    </button>
  );
}
