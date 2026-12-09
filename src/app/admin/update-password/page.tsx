import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFrame } from "@/components/admin/auth-frame";
import { UpdatePasswordForm } from "@/components/admin/update-password-form";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Set a new password" };

export default function UpdatePasswordPage() {
  return (
    <AuthFrame title="Set a new password" intro="Use at least 10 characters. A short phrase works well.">
      <Suspense fallback={<div className="h-56" />}>
        <SignedInOnly />
      </Suspense>
    </AuthFrame>
  );
}

async function SignedInOnly() {
  await requireUser();
  return <UpdatePasswordForm />;
}
