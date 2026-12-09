import { Suspense } from "react";
import { AnnouncementBar, Header } from "@/components/store/header";
import { BackToTop } from "@/components/store/back-to-top";
import { CartDrawer } from "@/components/store/cart-drawer";
import { Footer } from "@/components/store/footer";
import { NewsletterPopup } from "@/components/store/newsletter-popup";
import { getFeaturedProducts } from "@/features/catalog/queries";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  // Suggestions are a nice-to-have: never take the whole store down over them.
  const suggestions = await getFeaturedProducts(8).catch(() => []);

  return (
    <>
      {/* M4: read the announcement from settings (public_settings()) instead of constants. */}
      <AnnouncementBar
        items={["Checked before it ships", "Delivery across Nigeria", "Pay by bank transfer"]}
      />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer suggestions={suggestions} />
      <BackToTop />
      <Suspense fallback={null}>
        <NewsletterPopup />
      </Suspense>
    </>
  );
}
