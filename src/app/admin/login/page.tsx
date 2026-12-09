import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFrame } from "@/components/admin/auth-frame";
import { LoginForm } from "@/components/admin/login-form";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthFrame title="Admin sign in" intro="For the JaraCharge team only. There's no public sign-up.">
      <Suspense fallback={<div className="h-72" />}>
        <LoginForm connected={hasSupabaseEnv()} />
      </Suspense>
    </AuthFrame>
  );
}
