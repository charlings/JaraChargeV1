import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/store/page-intro";
import { ListingSkeleton, ProductListing } from "@/components/store/product-listing";

export const metadata: Metadata = {
  title: "Shop all products",
  description:
    "Laptop stands, headsets, USB-C hubs, backup power and more for remote work, checked before delivery.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 md:pt-8">
      <div className="border-hairline border-b pb-8 md:pb-10">
        <PageIntro crumbs={[{ href: "/", label: "Home" }, { label: "Shop" }]} title="All products">
          Everything for working from home, a hub or on the move. Each item shows whether it&apos;s in stock
          now or ships on order.
        </PageIntro>
      </div>
      <div className="mt-8 md:mt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <ProductListing searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
