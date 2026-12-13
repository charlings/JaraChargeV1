import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageIntro } from "@/components/store/page-intro";
import { ListingSkeleton, ProductListing } from "@/components/store/product-listing";
import { CategoryIcon } from "@/components/store/category-icon";
import { getCategories, getCategory } from "@/features/catalog/queries";

export async function generateStaticParams() {
  const categories = await getCategories();
  // Cache Components needs at least one param; a placeholder simply 404s.
  return (categories.length ? categories.map((c) => c.slug) : ["__placeholder__"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description: category.description || category.blurb || undefined,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 md:pt-8">
      <Suspense fallback={<ListingSkeleton />}>
        <Category {...props} />
      </Suspense>
    </div>
  );
}

async function Category({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  return (
    <>
      <div className="border-hairline flex items-end justify-between gap-8 border-b pb-8 md:pb-10">
        <div className="max-w-2xl min-w-0">
          <PageIntro
            crumbs={[
              { href: "/", label: "Home" },
              { href: "/shop", label: "Shop" },
              { label: category.name },
            ]}
            title={category.name}
          >
            {category.description || category.blurb}
          </PageIntro>
        </div>
        <div
          className="bg-subtle relative hidden size-36 shrink-0 overflow-hidden rounded-3xl sm:block lg:size-44"
          aria-hidden
        >
          {category.imageUrl ? (
            <Image
              src={category.imageUrl}
              alt=""
              fill
              sizes="176px"
              className="object-contain p-5 mix-blend-multiply"
            />
          ) : (
            <span className="text-fg/30 absolute inset-0 grid place-items-center">
              <CategoryIcon slug={category.slug} className="size-1/2" strokeWidth={1.2} />
            </span>
          )}
        </div>
      </div>
      <div className="mt-8 md:mt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <ProductListing searchParams={searchParams} category={category} />
        </Suspense>
      </div>
    </>
  );
}
