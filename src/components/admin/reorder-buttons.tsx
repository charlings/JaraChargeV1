"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { moveCategory } from "@/features/admin/actions/categories";

export function CategoryReorder({
  id,
  name,
  first,
  last,
}: {
  id: string;
  name: string;
  first: boolean;
  last: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const move = (direction: "up" | "down") =>
    start(async () => {
      const result = await moveCategory(id, direction);
      if (!result.ok) toast.error(result.message);
      router.refresh();
    });

  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={() => move("up")}
        disabled={first || pending}
        className="hover:bg-offwhite disabled:text-line grid size-8 place-items-center rounded-md"
        aria-label={`Move ${name} up`}
      >
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => move("down")}
        disabled={last || pending}
        className="hover:bg-offwhite disabled:text-line grid size-8 place-items-center rounded-md"
        aria-label={`Move ${name} down`}
      >
        <ArrowDown className="size-4" aria-hidden />
      </button>
    </div>
  );
}
