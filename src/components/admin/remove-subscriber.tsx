"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { removeSubscriber } from "@/features/admin/actions/newsletter";
import { ConfirmButton } from "./confirm-button";

export function RemoveSubscriber({ id, email }: { id: string; email: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      label={`Remove ${email}`}
      variant="danger-ghost"
      size="icon"
      title={`Remove ${email}?`}
      body="They won't get any more newsletters. If they sign up again later, they'll be added back."
      confirmLabel="Remove"
      action={() => removeSubscriber(id)}
      onDone={() => router.refresh()}
    >
      <Trash2 className="size-4" aria-hidden />
    </ConfirmButton>
  );
}
