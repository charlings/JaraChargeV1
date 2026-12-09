import Image from "next/image";
import type { ReactNode } from "react";
import { Logo } from "@/components/store/logo";

/** Two-panel frame for the admin login, reset and no-access screens. */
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
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="bg-night relative hidden overflow-hidden lg:block" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(60%_60%_at_50%_70%,rgb(57_120_246/0.28),transparent_70%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo tone="light" />
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <Image
              src="/sample/hero-headphones.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 448px, 0px"
              quality={92}
              className="object-contain drop-shadow-[0_40px_60px_rgb(0_0_0/0.6)]"
              priority
            />
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold tracking-tight text-white uppercase">
              Run the store
              <br />
              from one place.
            </p>
            <p className="mt-3 max-w-sm text-sm text-white/60">
              Products, orders, payments and inspection, all in the JaraCharge admin.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center bg-white px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Logo className="lg:hidden" />
          <h1 className="font-display mt-10 text-2xl font-extrabold tracking-tight uppercase lg:mt-0">
            {title}
          </h1>
          {intro && <div className="text-slate mt-2 text-sm leading-relaxed">{intro}</div>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
