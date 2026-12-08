import { AnnouncementBar, Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* M4: read the announcement from settings (public_settings()) instead of a constant. */}
      <AnnouncementBar text="Checked before it ships. Delivered across Nigeria." />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
