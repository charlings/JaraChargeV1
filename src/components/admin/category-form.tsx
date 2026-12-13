"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteCategory, saveCategory } from "@/features/admin/actions/categories";
import { slugify } from "@/features/admin/slug";
import { ConfirmButton } from "./confirm-button";
import { ImageField } from "./image-field";
import { Button, Card, Field, Input, Textarea } from "./ui";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  is_active: boolean;
};

export function CategoryForm({
  category,
  productCount = 0,
}: {
  category: Category | null;
  productCount?: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category));
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState<string | null>(category?.image_path ?? null);
  const [active, setActive] = useState(category?.is_active ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [folder] = useState(() => `categories/${category?.id ?? crypto.randomUUID()}`);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = await saveCategory(category?.id ?? null, {
        name,
        slug,
        description,
        image_path: image ?? "",
        is_active: active,
      });
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.message);
        return;
      }
      setErrors({});
      toast.success(result.message ?? "Saved.");
      if (!category && result.data) router.replace(`/admin/categories/${result.data.id}`);
      else router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
    >
      <Card title="Details">
        <div className="space-y-5">
          <Field id="name" label="Name" error={errors.name}>
            <Input
              id="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugEdited) setSlug(slugify(e.target.value));
              }}
              aria-invalid={errors.name ? true : undefined}
              required
            />
          </Field>
          <Field
            id="slug"
            label="Web address"
            error={errors.slug}
            hint={`jaracharge.ng/category/${slug || "…"}`}
          >
            <Input
              id="slug"
              value={slug}
              onChange={(e) => {
                setSlugEdited(true);
                setSlug(e.target.value);
              }}
              aria-invalid={errors.slug ? true : undefined}
              required
            />
          </Field>
          <Field
            id="description"
            label="Intro text"
            optional
            error={errors.description}
            hint="One or two sentences shown at the top of the category page."
          >
            <Textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
        </div>
      </Card>

      <div className="space-y-6">
        <Card title="Photo" description="Shown on the home page category tiles.">
          <ImageField value={image} onChange={setImage} folder={folder} />
        </Card>
        <Card title="Visibility">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-navy mt-0.5 size-4"
            />
            <span>
              <span className="font-semibold">Show on the store</span>
              <span className="text-muted block">
                When off, this category and all its products are hidden.
              </span>
            </span>
          </label>
        </Card>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" pending={pending}>
            {category ? "Save changes" : "Create category"}
          </Button>
          {category && (
            <ConfirmButton
              label="Delete"
              variant="danger-ghost"
              size="md"
              title={`Delete ${category.name}?`}
              body={
                productCount > 0
                  ? `It still has ${productCount} product${productCount === 1 ? "" : "s"}. Move them to another category first, or hide this category instead.`
                  : "This can't be undone."
              }
              confirmLabel="Delete category"
              action={() => deleteCategory(category.id)}
              onDone={() => router.replace("/admin/categories")}
            />
          )}
        </div>
      </div>
    </form>
  );
}
