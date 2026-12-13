import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContentPageView } from "@/components/store/content-page";
import { getPage, getPolicies, STANDALONE_PAGES } from "@/features/catalog/queries";

export async function generateStaticParams() {
  const policies = await getPolicies();
  return (policies.length ? policies.map((p) => p.slug) : ["__placeholder__"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const page = STANDALONE_PAGES.includes(slug) ? null : await getPage(slug);
  if (!page) return { title: "Page not found" };
  return { title: page.title, alternates: { canonical: `/policies/${page.slug}` } };
}

export default function PolicyPage(props: PageProps<"/policies/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto h-[60vh] max-w-3xl" aria-hidden />}>
      <Policy params={props.params} />
    </Suspense>
  );
}

async function Policy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (STANDALONE_PAGES.includes(slug)) notFound();
  const [page, policies] = await Promise.all([getPage(slug), getPolicies()]);
  if (!page) notFound();

  const others = policies.filter((p) => p.slug !== page.slug);
  return (
    <ContentPageView page={page} crumbs={[{ href: "/", label: "Home" }]}>
      {others.length > 0 && (
        <nav aria-label="Other policies" className="border-hairline mt-14 border-t pt-8">
          <h2 className="text-fg text-sm font-medium">Other policies</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/policies/${p.slug}`}
                  className="border-hairline text-fg hover:bg-subtle inline-flex h-9 items-center rounded-full border px-4 text-sm"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </ContentPageView>
  );
}
