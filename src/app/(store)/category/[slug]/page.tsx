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
      <div className="bg-stage relative overflow-hidden rounded-[18px] px-6 py-7 sm:px-10 sm:py-9">
        <div className="max-w-xl sm:pr-40">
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
        <div className="absolute top-1/2 right-8 hidden size-36 -translate-y-1/2 sm:block" aria-hidden>
          {category.imageUrl ? (
            <Image
              src={category.imageUrl}
              alt=""
              fill
              sizes="144px"
              className="object-contain mix-blend-multiply drop-shadow-[0_14px_18px_rgb(15_27_43/0.2)]"
            />
          ) : (
            <CategoryIcon slug={category.slug} className="text-navy/15 size-full" strokeWidth={1.2} />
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
