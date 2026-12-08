import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/store/logo";

export default function NotFound() {
  return (
    <main className="bg-offwhite grid flex-1 place-items-center px-4 py-24 text-center">
      <div>
        <Logo className="justify-center" />
        <h1 className="text-navy mt-8 text-3xl font-extrabold">This page isn&apos;t here (yet)</h1>
        <p className="text-slate mx-auto mt-3 max-w-md">
          The link may be old, or this part of the store is still being built.
        </p>
        <ButtonLink href="/" className="mt-8">
          Back to the store
        </ButtonLink>
      </div>
    </main>
  );
}
