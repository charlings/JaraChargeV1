import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthFrame } from "@/components/admin/auth-frame";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "No access" };

export default function NoAccessPage({ searchParams }: PageProps<"/admin/no-access">) {
  return (
    <Suspense fallback={<AuthFrame title="No access">{null}</AuthFrame>}>
      <NoAccess searchParams={searchParams} />
    </Suspense>
  );
}

async function NoAccess({ searchParams }: Pick<PageProps<"/admin/no-access">, "searchParams">) {
  const { user, profile } = await getSession();
  if (!user) redirect("/admin/login");

  const ownerOnly = (await searchParams).reason === "owner" && profile;

  if (ownerOnly) {
    return (
      <AuthFrame
        title="Owner only"
        intro="Suppliers, costs, reports and settings are only open to the store owner."
      >
        <Link
          href="/admin"
          className="bg-accent text-accent-fg hover:bg-accent-hover rounded-control inline-flex h-11 w-full items-center justify-center text-sm font-medium transition-colors"
        >
          Back to the dashboard
        </Link>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title="No access yet"
      intro={
        <>
          You&apos;re signed in as <strong className="text-fg font-medium">{user.email}</strong>, but this
          account isn&apos;t set up as a JaraCharge admin. Ask the owner to add you.
        </>
      }
    >
      <SignOutButton full />
    </AuthFrame>
  );
}
