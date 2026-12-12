import type { Metadata } from "next";
import { ThemeScript } from "@/components/ui/theme";
import { SIDEBAR_KEY, THEME_ROOT_ID } from "@/lib/theme-ids";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · JaraCharge admin" },
  robots: { index: false, follow: false },
};

/** Remembered sidebar state, applied before paint like the theme. */
const sidebarScript = `try{if(localStorage.getItem("${SIDEBAR_KEY}")==="collapsed")document.getElementById("${THEME_ROOT_ID}").dataset.sidebar="collapsed"}catch(e){}`;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div
      id={THEME_ROOT_ID}
      // The theme and sidebar scripts change this element before React hydrates it.
      suppressHydrationWarning
      className="group/admin bg-subtle text-fg flex min-h-full flex-1 flex-col [--sidebar-width:0px] lg:[--sidebar-width:240px] lg:data-[sidebar=collapsed]:[--sidebar-width:64px]"
    >
      <ThemeScript />
      <script dangerouslySetInnerHTML={{ __html: sidebarScript }} />
      {children}
    </div>
  );
}
