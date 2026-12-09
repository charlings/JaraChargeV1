import { siFacebook, siInstagram, siTiktok, siWhatsapp, siX } from "simple-icons";

const icons = {
  instagram: siInstagram,
  x: siX,
  tiktok: siTiktok,
  facebook: siFacebook,
  whatsapp: siWhatsapp,
};

export type Brand = keyof typeof icons;

/** Official brand marks (simple-icons), drawn in the current text colour. */
export function BrandIcon({ brand, className }: { brand: Brand; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={icons[brand].path} />
    </svg>
  );
}
