"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Markdown } from "@/components/store/markdown";
import { savePage } from "@/features/admin/actions/settings";
import { pageAddress } from "@/features/catalog/pages";
import { cn } from "@/lib/utils";
import { Button, Card, Field, Input } from "./ui";

export function PageEditor({ page }: { page: { slug: string; title: string; body: string } }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [title, setTitle] = useState(page.title);
  const [body, setBody] = useState(page.body);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dirty = title !== page.title || body !== page.body;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await savePage(page.slug, { title, body });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        toast.error(r.message);
        return;
      }
      setErrors({});
      toast.success(r.message ?? "Saved.");
      router.refresh();
    });
  }

  const tabClass = (t: typeof tab) =>
    cn(
      "h-8 rounded-md px-3 text-[13px] font-medium lg:hidden",
      tab === t
        ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-white/10"
        : "text-muted hover:text-fg",
    );

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card>
        <Field id="title" label="Title" error={errors.title}>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </Field>
      </Card>

      <div className="flex gap-2 lg:hidden" role="tablist" aria-label="Editor view">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "write"}
          className={tabClass("write")}
          onClick={() => setTab("write")}
        >
          Write
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "preview"}
          className={tabClass("preview")}
          onClick={() => setTab("preview")}
        >
          Preview
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Text"
          description="Markdown: ## Heading, **bold**, - list item, [link text](/contact)."
          className={cn(tab !== "write" && "hidden lg:block")}
        >
          <label htmlFor="body" className="sr-only">
            Page text
          </label>
          <textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={24}
            spellCheck
            aria-invalid={errors.body ? true : undefined}
            className="border-hairline focus:border-accent bg-surface w-full rounded-[8px] border p-3 font-mono text-sm leading-relaxed focus:outline-none"
          />
          {errors.body && <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errors.body}</p>}
        </Card>
        <Card
          title="Preview"
          description="How it looks on the store."
          className={cn(tab !== "preview" && "hidden lg:block")}
        >
          <h2 className="text-fg text-2xl font-semibold tracking-[-0.02em]">{title || "Untitled"}</h2>
          {body.trim() ? (
            <Markdown className="mt-5">{body}</Markdown>
          ) : (
            <p className="text-muted mt-5 text-sm">Nothing written yet.</p>
          )}
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" pending={pending} disabled={!dirty}>
          Save page
        </Button>
        <a
          href={pageAddress(page.slug)}
          target="_blank"
          rel="noreferrer"
          className="text-accent inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
        >
          View on store <ExternalLink className="size-3.5" aria-hidden />
        </a>
        {dirty && <span className="text-muted text-sm">Unsaved changes</span>}
      </div>
    </form>
  );
}
