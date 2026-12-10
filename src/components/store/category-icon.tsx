import { createElement } from "react";
import type { LucideProps } from "lucide-react";
import { categoryIcon } from "@/features/catalog/categories";

/** The line icon for a category, used until the owner uploads a category photo. */
export function CategoryIcon({ slug, ...props }: LucideProps & { slug: string }) {
  return createElement(categoryIcon(slug), { "aria-hidden": true, ...props });
}
