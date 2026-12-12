import { LogOut } from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

export function SignOutButton({ full = false }: { full?: boolean }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className={cn(
          "rounded-control inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors",
          full
            ? "border-hairline text-fg hover:bg-subtle h-11 w-full border"
            : "text-muted hover:text-fg hover:bg-sunken h-9 px-3",
        )}
      >
        <LogOut className="size-4" aria-hidden />
        Sign out
      </button>
    </form>
  );
}
