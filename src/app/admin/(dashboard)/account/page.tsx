import { KeyRound } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeSwitcher } from "@/components/ui/theme";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Account" description="Your login and how the admin looks on this device." />
      <Suspense fallback={<div className="rounded-card bg-sunken mt-8 h-64 animate-pulse" aria-hidden />}>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  const admin = await requireAdmin();
  return (
    <div className="mt-8 grid max-w-2xl gap-5">
      <Card title="Your login">
        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted text-[13px]">Name</dt>
            <dd className="text-fg mt-1 font-medium">{admin.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-muted text-[13px]">Email</dt>
            <dd className="text-fg mt-1 truncate font-medium">{admin.email}</dd>
          </div>
          <div>
            <dt className="text-muted text-[13px]">Role</dt>
            <dd className="text-fg mt-1 font-medium">{admin.role === "owner" ? "Owner" : "Staff"}</dd>
          </div>
        </dl>
        <p className="text-muted mt-4 text-[13px]">
          {admin.role === "owner"
            ? "Change names and roles in Settings → Admin users."
            : "Ask the owner if your name or role needs changing."}
        </p>
        <div className="border-hairline mt-5 flex flex-wrap gap-2 border-t pt-5">
          <ButtonLink href="/admin/update-password" variant="secondary">
            <KeyRound aria-hidden /> Change password
          </ButtonLink>
          <SignOutButton />
        </div>
      </Card>
      <Card title="Appearance" description="Saved on this device only. The store always stays light.">
        <ThemeSwitcher />
      </Card>
    </div>
  );
}
