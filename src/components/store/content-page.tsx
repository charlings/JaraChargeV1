import type { ContentPage } from "@/features/catalog/types";
import { Markdown } from "./markdown";
import { PageIntro } from "./page-intro";

const updated = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

/** A page the owner writes in the admin (policies, about, FAQ). */
export function ContentPageView({
  page,
  crumbs,
  children,
}: {
  page: ContentPage;
  crumbs: { href?: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-20 sm:px-6 md:pt-8">
      <PageIntro crumbs={[...crumbs, { label: page.title }]} title={page.title} />
      <p className="text-slate mt-3 text-xs">Last updated {updated.format(new Date(page.updatedAt))}</p>
      <Markdown className="mt-8">{page.body}</Markdown>
      {children}
    </div>
  );
}
