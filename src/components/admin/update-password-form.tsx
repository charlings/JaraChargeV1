"use client";

import { useActionState } from "react";
import { updatePassword, type AuthFormState } from "@/features/auth/actions";
import { Field, FormMessage, PasswordInput, SubmitButton } from "./form-bits";

const idle: AuthFormState = { status: "idle", message: "" };

export function UpdatePasswordForm() {
  const [state, action] = useActionState(updatePassword, idle);

  return (
    <form action={action} className="space-y-5">
      <FormMessage {...state} />
      <Field id="new-password" label="New password">
        <PasswordInput
          id="new-password"
          name="password"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </Field>
      <Field id="confirm-password" label="Type it again">
        <PasswordInput
          id="confirm-password"
          name="confirm"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </Field>
      <SubmitButton pendingLabel="Saving…">Save password</SubmitButton>
    </form>
  );
}
