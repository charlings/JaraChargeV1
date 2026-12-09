import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · JaraCharge admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="bg-offwhite text-ink flex min-h-full flex-1 flex-col">{children}</div>;
}
