import type { ReactNode } from "react";
import { Logo } from "@/components/store/logo";

/** Sign-in, password and no-access screens: one quiet, centred panel. Follows the admin theme. */
export function AuthFrame({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[380px]">
        <Logo href="/" label="JaraCharge store" />
        <div className="border-hairline bg-surface mt-8 rounded-2xl border p-7 sm:p-8">
          <h1 className="text-fg text-xl font-semibold tracking-[-0.02em]">{title}</h1>
          {intro && <div className="text-muted mt-1.5 text-sm leading-relaxed">{intro}</div>}
          <div className="mt-7">{children}</div>
        </div>
        <p className="text-muted mt-6 text-center text-xs">JaraCharge admin. For the store team only.</p>
      </div>
    </main>
  );
}
