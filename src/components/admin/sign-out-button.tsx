import { LogOut } from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

export function SignOutButton({ full = false }: { full?: boolean }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className={cn(
          "rounded-control inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors",
          full
            ? "border-line text-ink hover:bg-offwhite h-12 w-full border tracking-wide uppercase"
            : "text-slate hover:text-ink hover:bg-offwhite h-9 px-3",
        )}
      >
        <LogOut className="size-4" aria-hidden />
        Sign out
      </button>
    </form>
  );
}
