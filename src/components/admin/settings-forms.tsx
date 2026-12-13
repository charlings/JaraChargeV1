"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Copy, Link2, MessageCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  inviteAdmin,
  newSignInLink,
  removeAdmin,
  saveStoreSettings,
  setAdminRole,
} from "@/features/admin/actions/settings";
import type { AdminListRow, StoreSettings } from "@/features/admin/settings";
import { SOCIALS } from "@/features/admin/settings-schema";
import { formatPhoneLocal } from "@/lib/phone";
import { ConfirmButton } from "./confirm-button";
import { Badge, Button, buttonClass, Card, Field, Input, Select, Textarea } from "./ui";

/* ─── Store details ────────────────────────────────────────────────────────── */

export function StoreSettingsForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [v, setV] = useState({
    store_name: settings.store_name,
    whatsapp_number: settings.whatsapp_number ? formatPhoneLocal(settings.whatsapp_number) : "",
    bank_name: settings.bank_name ?? "",
    account_name: settings.account_name ?? "",
    account_number: settings.account_number ?? "",
    announcement: settings.announcement ?? "",
    delivery_note: settings.delivery_note ?? "",
    socials: Object.fromEntries(SOCIALS.map((s) => [s.key, settings.socials[s.key] ?? ""])) as Record<
      string,
      string
    >,
  });
  const [dirty, setDirty] = useState(false);
  const set = (key: keyof typeof v, value: string) => {
    setV((x) => ({ ...x, [key]: value }));
    setDirty(true);
  };
  const field = (key: Exclude<keyof typeof v, "socials">) => ({
    id: key,
    value: v[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
    "aria-invalid": errors[key] ? true : undefined,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveStoreSettings(v);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.message);
        return;
      }
      setErrors({});
      setDirty(false);
      toast.success(r.message ?? "Saved.");
      router.refresh();
    });
  }

  const parts = v.announcement
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card
        title="WhatsApp and payment"
        description="Used in checkout messages and the payment details you send."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="whatsapp_number"
            label="Store WhatsApp number"
            error={errors.whatsapp_number}
            hint="Customers' orders open WhatsApp to this number. Changes apply to the next checkout."
          >
            <Input {...field("whatsapp_number")} inputMode="tel" autoComplete="off" required />
          </Field>
          <Field
            id="store_name"
            label="Store name"
            error={errors.store_name}
            hint="Used in WhatsApp messages."
          >
            <Input {...field("store_name")} required />
          </Field>
          <Field id="bank_name" label="Bank" error={errors.bank_name}>
            <Input {...field("bank_name")} placeholder="e.g. GTBank" />
          </Field>
          <Field id="account_name" label="Account name" error={errors.account_name}>
            <Input {...field("account_name")} />
          </Field>
          <Field
            id="account_number"
            label="Account number"
            error={errors.account_number}
            hint="10 digits (NUBAN)."
          >
            <Input {...field("account_number")} inputMode="numeric" maxLength={12} />
          </Field>
        </div>
        {!(v.bank_name && v.account_name && v.account_number) && (
          <p className="mt-5 rounded-[8px] bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
            Fill in all three bank details to send payment instructions from an order.
          </p>
        )}
      </Card>

      <Card title="On the store">
        <div className="space-y-5">
          <Field
            id="announcement"
            label="Announcement bar"
            optional
            error={errors.announcement}
            hint="Use | to split it into parts. Phones show the first part only. Leave empty for the default."
          >
            <Input
              {...field("announcement")}
              placeholder="Nationwide delivery | Every order inspected before dispatch"
            />
          </Field>
          {parts.length > 0 && (
            <div className="border-hairline rounded-lg border bg-[#f8fafc] px-4 py-2 text-center text-xs text-[#5b6779]">
              {parts.map((p, i) => (
                <span key={i}>
                  {i > 0 && (
                    <span className="mx-3 text-[#09090b]/20" aria-hidden>
                      /
                    </span>
                  )}
                  {p}
                </span>
              ))}
            </div>
          )}
          <Field
            id="delivery_note"
            label="Delivery note"
            optional
            error={errors.delivery_note}
            hint="Shown on the store's contact page."
          >
            <Textarea {...field("delivery_note")} rows={2} />
          </Field>
        </div>
      </Card>

      <Card title="Social links" description="Icons show in the store footer for the ones you fill in.">
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIALS.map((s) => (
            <Field
              key={s.key}
              id={`social-${s.key}`}
              label={s.label}
              optional
              error={errors[`socials.${s.key}`]}
            >
              <Input
                id={`social-${s.key}`}
                value={v.socials[s.key]}
                onChange={(e) => {
                  setV((x) => ({ ...x, socials: { ...x.socials, [s.key]: e.target.value } }));
                  setDirty(true);
                }}
                placeholder={`${s.hosts[0]}/yourpage`}
                aria-invalid={errors[`socials.${s.key}`] ? true : undefined}
              />
            </Field>
          ))}
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" pending={pending}>
          Save settings
        </Button>
        {dirty && <span className="text-muted text-sm">Unsaved changes</span>}
      </div>
    </form>
  );
}

/* ─── Admin users ──────────────────────────────────────────────────────────── */

const dateFormat = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

export function AdminUsers({ admins, me }: { admins: AdminListRow[]; me: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [link, setLink] = useState<{ name: string; url: string } | null>(null);
  const [form, setForm] = useState({ full_name: "", email: "", role: "staff" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const run = (fn: () => Promise<{ ok: boolean; message?: string; fieldErrors?: Record<string, string> }>) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.message ?? "Something went wrong.");
        return;
      }
      setErrors({});
      if (r.message) toast.success(r.message);
      router.refresh();
    });

  function invite(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await inviteAdmin(form);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.message);
        return;
      }
      setErrors({});
      toast.success(r.message ?? "Added.");
      setLink({ name: form.full_name, url: r.data!.link });
      setForm({ full_name: "", email: "", role: "staff" });
      router.refresh();
    });
  }

  return (
    <Card
      title="Admin users"
      description="Staff can manage orders and stock. Owners also see costs, reports and settings."
    >
      <ul className="divide-hairline -mt-2 divide-y">
        {admins.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-fg text-sm font-semibold">
                {a.name} {a.id === me && <span className="text-muted font-normal">(you)</span>}
              </p>
              <p className="text-muted text-sm">
                {a.email}
                {" · "}
                {a.lastSignIn
                  ? `Last signed in ${dateFormat.format(new Date(a.lastSignIn))}`
                  : "Hasn't signed in yet"}
              </p>
            </div>
            {a.id === me ? (
              <Badge tone="blue">Owner</Badge>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor={`role-${a.id}`}>
                  Role for {a.name}
                </label>
                <Select
                  id={`role-${a.id}`}
                  value={a.role}
                  disabled={pending}
                  onChange={(e) => run(() => setAdminRole(a.id, e.target.value))}
                  className="h-9 w-28"
                >
                  <option value="staff">Staff</option>
                  <option value="owner">Owner</option>
                </Select>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const r = await newSignInLink(a.id);
                      if (!r.ok) return void toast.error(r.message);
                      setLink({ name: a.name, url: r.data!.link });
                    })
                  }
                >
                  <Link2 className="size-4" aria-hidden /> Sign-in link
                </Button>
                <ConfirmButton
                  label="Remove"
                  confirmLabel="Remove"
                  variant="danger-ghost"
                  title={`Remove ${a.name}?`}
                  body="Their login is deleted and they can't sign in again. Orders they handled keep their history."
                  action={() => removeAdmin(a.id)}
                  onDone={() => router.refresh()}
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      {link && <InviteLink name={link.name} url={link.url} onDone={() => setLink(null)} />}

      <form onSubmit={invite} className="border-hairline mt-4 border-t pt-5">
        <h3 className="text-fg text-sm font-semibold">Add someone</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_1fr_130px_auto] sm:items-end">
          <Field id="invite-name" label="Name" error={errors.full_name}>
            <Input
              id="invite-name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />
          </Field>
          <Field id="invite-email" label="Email" error={errors.email}>
            <Input
              id="invite-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </Field>
          <Field id="invite-role" label="Role">
            <Select
              id="invite-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="staff">Staff</option>
              <option value="owner">Owner</option>
            </Select>
          </Field>
          <Button
            type="submit"
            pending={pending}
            className={errors.full_name || errors.email ? "sm:mb-7" : undefined}
          >
            <UserPlus className="size-4" aria-hidden /> Add
          </Button>
        </div>
      </form>
    </Card>
  );
}

function InviteLink({ name, url, onDone }: { name: string; url: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const message = `Hi ${name.split(" ")[0]}, here's your link to the JaraCharge admin. Open it, then set your password: ${url}`;
  return (
    <div className="bg-accent-soft mt-4 rounded-[10px] p-4" role="status">
      <p className="text-fg text-sm font-semibold">Send {name} this sign-in link</p>
      <p className="text-muted mt-0.5 text-sm">
        It works once and expires after about an hour. If it expires, use “Sign-in link” to make a new one.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Input
          readOnly
          value={url}
          aria-label="Sign-in link"
          className="min-w-0 flex-1 font-mono text-xs"
          onFocus={(e) => e.currentTarget.select()}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={async () => {
            await navigator.clipboard.writeText(url).catch(() => {});
            setCopied(true);
          }}
        >
          {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noreferrer"
          className={buttonClass("primary", "md")}
        >
          <MessageCircle className="size-4" aria-hidden /> Send on WhatsApp
        </a>
        <Button type="button" variant="ghost" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}
