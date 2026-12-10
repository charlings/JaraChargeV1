import { Suspense } from "react";
import { AnnouncementBar, Header } from "@/components/store/header";
import { BackToTop } from "@/components/store/back-to-top";
import { CartDrawer } from "@/components/store/cart-drawer";
import { Footer } from "@/components/store/footer";
import { NewsletterPopup } from "@/components/store/newsletter-popup";
import { getCategories, getFeaturedProducts, getPublicSettings } from "@/features/catalog/queries";

const defaultAnnouncement = ["Checked before it ships", "Delivery across Nigeria", "Pay by bank transfer"];

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  // Suggestions are a nice-to-have: never take the whole store down over them.
  const [suggestions, categories, settings] = await Promise.all([
    getFeaturedProducts(8).catch(() => []),
    getCategories(),
    getPublicSettings().catch(() => null),
  ]);
  // The owner writes the announcement in Settings; "|" separates the parts shown on wider screens.
  const announcement = settings?.announcement
    ? settings.announcement
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean)
    : defaultAnnouncement;

  return (
    <>
      <AnnouncementBar items={announcement} />
      <Header categories={categories} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer categories={categories} socials={settings?.socials} />
      <CartDrawer suggestions={suggestions} />
      <BackToTop />
      <Suspense fallback={null}>
        <NewsletterPopup />
      </Suspense>
    </>
  );
}
