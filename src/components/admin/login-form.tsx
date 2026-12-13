"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { requestPasswordReset, signIn, type AuthFormState } from "@/features/auth/actions";
import { Field, FormMessage, PasswordInput, SubmitButton, TextInput } from "./form-bits";

const idle: AuthFormState = { status: "idle", message: "" };

const linkErrors: Record<string, string> = {
  link: "That link has expired or was already used. Request a new one below.",
};

export function LoginForm({ connected }: { connected: boolean }) {
  const params = useSearchParams();
  const [view, setView] = useState<"sign-in" | "reset">(params.get("error") ? "reset" : "sign-in");
  const [email, setEmail] = useState("");

  return view === "sign-in" ? (
    <SignInForm
      connected={connected}
      next={params.get("next") ?? ""}
      email={email}
      onEmail={setEmail}
      onForgot={() => setView("reset")}
    />
  ) : (
    <ResetForm
      connected={connected}
      email={email}
      onEmail={setEmail}
      notice={linkErrors[params.get("error") ?? ""]}
      onBack={() => setView("sign-in")}
    />
  );
}

function NotConnected() {
  return (
    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13px] text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
      The database isn&apos;t connected yet. Add the Supabase keys to <code>.env.local</code> to sign in.
    </p>
  );
}

function SignInForm({
  connected,
  next,
  email,
  onEmail,
  onForgot,
}: {
  connected: boolean;
  next: string;
  email: string;
  onEmail: (v: string) => void;
  onForgot: () => void;
}) {
  const [state, action] = useActionState(signIn, idle);

  return (
    <form action={action} className="space-y-5">
      {!connected && <NotConnected />}
      <FormMessage {...state} />
      <input type="hidden" name="next" value={next} />
      <Field id="email" label="Email">
        <TextInput
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => onEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </Field>
      <Field
        id="password"
        label="Password"
        hint={
          <button
            type="button"
            onClick={onForgot}
            className="text-muted hover:text-fg text-[13px] font-medium underline-offset-4 hover:underline"
          >
            Forgot password?
          </button>
        }
      >
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </Field>
      <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}

function ResetForm({
  connected,
  email,
  onEmail,
  notice,
  onBack,
}: {
  connected: boolean;
  email: string;
  onEmail: (v: string) => void;
  notice?: string;
  onBack: () => void;
}) {
  const [state, action] = useActionState(requestPasswordReset, idle);

  return (
    <form action={action} className="space-y-5">
      {!connected && <NotConnected />}
      {notice && state.status === "idle" && <FormMessage status="error" message={notice} />}
      <FormMessage {...state} />
      <p className="text-muted text-sm">
        Enter your admin email and we&apos;ll send a link to set a new password.
      </p>
      <Field id="reset-email" label="Email">
        <TextInput
          id="reset-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => onEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </Field>
      <SubmitButton pendingLabel="Sending…">Send reset link</SubmitButton>
      <button
        type="button"
        onClick={onBack}
        className="text-muted hover:text-fg w-full text-center text-[13px] font-medium underline-offset-4 hover:underline"
      >
        Back to sign in
      </button>
    </form>
  );
}
