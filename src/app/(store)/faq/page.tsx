import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/store/content-page";
import { getPage } from "@/features/catalog/queries";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("faq");
  return { title: page?.title ?? "Frequently asked questions", alternates: { canonical: "/faq" } };
}

export default async function FaqPage() {
  const page = await getPage("faq");
  if (!page) notFound();
  return <ContentPageView page={page} crumbs={[{ href: "/", label: "Home" }]} />;
}
