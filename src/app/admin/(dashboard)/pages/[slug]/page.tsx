import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { PageEditor } from "@/components/admin/page-editor";
import { PageHeader } from "@/components/admin/page-header";
import { listPages } from "@/features/admin/settings";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit page" };

export default function EditPagePage(props: PageProps<"/admin/pages/[slug]">) {
  return (
    <>
      <Link href="/admin/pages" className="text-slate hover:text-ink inline-flex items-center gap-1 text-sm">
        <ChevronLeft className="size-4" aria-hidden /> Pages
      </Link>
      <Suspense fallback={<div className="rounded-card bg-offwhite mt-6 h-96 animate-pulse" aria-hidden />}>
        <Body params={props.params} />
      </Suspense>
    </>
  );
}

async function Body({ params }: { params: Promise<{ slug: string }> }) {
  await requireOwner();
  const { slug } = await params;
  const page = (await listPages()).find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <>
      <div className="mt-3">
        <PageHeader title={page.title} description="Changes show on the store as soon as you save." />
      </div>
      <div className="mt-8">
        <PageEditor page={page} />
      </div>
    </>
  );
}
