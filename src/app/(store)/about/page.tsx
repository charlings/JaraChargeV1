import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/store/content-page";
import { getPage } from "@/features/catalog/queries";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about");
  return { title: page?.title ?? "About JaraCharge", alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  const page = await getPage("about");
  if (!page) notFound();
  return <ContentPageView page={page} crumbs={[{ href: "/", label: "Home" }]} />;
}
