import { AnnouncementBar, Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* M4: read the announcement from settings (public_settings()) instead of a constant. */}
      <AnnouncementBar
        items={["Checked before it ships", "Delivery across Nigeria", "Pay by bank transfer"]}
      />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
