import { photos } from "./photos";
import type { BundleSummary, CategorySummary, ProductSummary } from "./types";

/**
 * SAMPLE catalogue shown only when no Supabase project is connected (local dev, design review).
 * Mirrors supabase/sample-data.sql. Prices are placeholders, not supplier quotes.
 */

export const sampleCategories: CategorySummary[] = [
  {
    slug: "workspace-essentials",
    name: "Workspace Essentials",
    blurb: "Stands, keyboards, mice, desk mats",
    imageUrl: photos.catWorkspace,
  },
  {
    slug: "audio-video",
    name: "Audio & Video",
    blurb: "Headsets, webcams, microphones",
    imageUrl: photos.catAudio,
  },
  {
    slug: "connectivity",
    name: "Connectivity",
    blurb: "USB-C hubs, adapters, docks",
    imageUrl: photos.catConnectivity,
  },
  {
    slug: "power-charging",
    name: "Power & Charging",
    blurb: "Mini UPS, power banks, surge protection",
    imageUrl: photos.catPower,
  },
  {
    slug: "storage-memory",
    name: "Storage & Memory",
    blurb: "Portable SSDs, flash drives",
    imageUrl: photos.catStorage,
  },
  {
    slug: "workspace-lifestyle",
    name: "Workspace Lifestyle",
    blurb: "Desk lamps, bags, organisers",
    imageUrl: photos.catLifestyle,
  },
];

const p = (
  sku: string,
  slug: string,
  name: string,
  categorySlug: string,
  price: number,
  availability: ProductSummary["availability"],
  extra: Partial<ProductSummary> = {},
): ProductSummary => ({
  id: `sample-${sku}`,
  sku,
  slug,
  name,
  categorySlug,
  price,
  availability,
  shortDescription: null,
  compareAtPrice: null,
  stockQty: null,
  leadTimeDays: availability === "on_order" ? 2 : null,
  imageUrl: null,
  imageAlt: name,
  ...extra,
});

export const sampleProducts: ProductSummary[] = [
  p(
    "JC-WS-STAND-01",
    "adjustable-aluminium-laptop-stand",
    "Adjustable Aluminium Laptop Stand",
    "workspace-essentials",
    15000,
    "in_stock",
    {
      compareAtPrice: 18000,
      stockQty: 3,
      imageUrl: photos.stand,
      shortDescription: "Raises your screen to eye level and folds flat for travel.",
    },
  ),
  p(
    "JC-WS-COMBO-01",
    "wireless-keyboard-and-mouse-combo",
    "Wireless Keyboard and Mouse Combo",
    "workspace-essentials",
    16500,
    "on_order",
    {
      imageUrl: photos.combo,
      shortDescription: "Quiet full-size keys and a mouse on one USB receiver.",
    },
  ),
  p(
    "JC-AV-HEADSET-01",
    "usb-headset-noise-cancelling-mic",
    "USB Headset with Noise-Cancelling Mic",
    "audio-video",
    34000,
    "limited_stock",
    {
      stockQty: 2,
      imageUrl: photos.headset,
      shortDescription: "Clear voice for support shifts and long calls.",
    },
  ),
  p(
    "JC-AV-WEBCAM-01",
    "1080p-webcam-with-microphone",
    "1080p Webcam with Microphone",
    "audio-video",
    28000,
    "on_order",
    {
      leadTimeDays: 3,
      imageUrl: photos.webcam,
      shortDescription: "Sharp video for interviews and meetings.",
    },
  ),
  p("JC-CN-HUB-01", "6-in-1-usb-c-hub", "6-in-1 USB-C Hub", "connectivity", 19500, "in_stock", {
    stockQty: 4,
    imageUrl: photos.hub,
    shortDescription: "HDMI, USB-A, SD and charging from one port.",
  }),
  p(
    "JC-PW-UPS-01",
    "mini-dc-ups-for-wifi-router",
    "Mini DC UPS for Wi-Fi Router",
    "power-charging",
    29000,
    "on_order",
    {
      imageUrl: photos.ups,
      shortDescription: "Keeps your router online when NEPA takes light.",
    },
  ),
  p(
    "JC-PW-BANK-01",
    "20000mah-laptop-power-bank-65w",
    "20,000 mAh Laptop Power Bank (65 W)",
    "power-charging",
    48000,
    "on_order",
    {
      leadTimeDays: 3,
      imageUrl: photos.powerBank,
      shortDescription: "Charges USB-C laptops and phones on the go.",
    },
  ),
  p(
    "JC-ST-SSD-01",
    "portable-ssd-500gb-usb-c",
    "Portable SSD 500 GB (USB-C)",
    "storage-memory",
    65000,
    "on_order",
    {
      leadTimeDays: 3,
      imageUrl: photos.ssd,
      shortDescription: "Fast backups and file transfers in your pocket.",
    },
  ),
  p(
    "JC-WS-MOUSE-01",
    "ergonomic-vertical-wireless-mouse",
    "Ergonomic Wireless Mouse",
    "workspace-essentials",
    14000,
    "on_order",
    {
      imageUrl: photos.mouse,
      shortDescription: "Rests your wrist in a natural position.",
    },
  ),
  p(
    "JC-WS-MAT-01",
    "large-desk-mat-90x40",
    "Large Desk Mat (90 × 40 cm)",
    "workspace-essentials",
    9000,
    "on_order",
    {
      imageUrl: photos.mat,
      shortDescription: "Smooth surface for keyboard and mouse.",
    },
  ),
  p(
    "JC-CN-HDMI-01",
    "usb-c-to-hdmi-adapter-4k",
    "USB-C to HDMI Adapter (4K)",
    "connectivity",
    9500,
    "on_order",
    {
      imageUrl: photos.hdmi,
      shortDescription: "Connect your laptop to a monitor or TV.",
    },
  ),
  p(
    "JC-LS-LAMP-01",
    "led-desk-lamp-with-usb-port",
    "LED Desk Lamp with USB Port",
    "workspace-lifestyle",
    15000,
    "on_order",
    {
      imageUrl: photos.lamp,
      shortDescription: "Dimmable, with warm and cool modes.",
    },
  ),
  p(
    "JC-PW-SURGE-01",
    "surge-protector-extension-6-way",
    "Surge Protector Extension (6 Way)",
    "power-charging",
    12000,
    "on_order",
  ),
  p(
    "JC-AV-MIC-01",
    "usb-condenser-microphone",
    "USB Condenser Microphone",
    "audio-video",
    32000,
    "on_order",
    { leadTimeDays: 3 },
  ),
  p(
    "JC-LS-BAG-01",
    "professional-laptop-backpack",
    "Professional Laptop Backpack",
    "workspace-lifestyle",
    28000,
    "out_of_stock",
  ),
];

const bySku = (sku: string) => sampleProducts.find((x) => x.sku === sku)!;

function bundle(
  id: string,
  slug: string,
  name: string,
  description: string,
  price: number,
  skus: string[],
): BundleSummary {
  const items = skus.map(bySku);
  return {
    id: `sample-${id}`,
    slug,
    name,
    description,
    price,
    itemsTotal: items.reduce((n, i) => n + i.price, 0),
    items: items.map((i) => ({ name: i.name, quantity: 1, imageUrl: i.imageUrl })),
  };
}

export const sampleBundles: BundleSummary[] = [
  bundle(
    "starter",
    "jaracharge-starter",
    "Starter Desk",
    "A comfortable first setup for a new remote job.",
    38500,
    ["JC-WS-STAND-01", "JC-WS-COMBO-01", "JC-WS-MAT-01"],
  ),
  bundle(
    "professional",
    "jaracharge-professional",
    "Call Ready",
    "For support agents and VAs who are on calls all day.",
    86000,
    ["JC-AV-HEADSET-01", "JC-AV-WEBCAM-01", "JC-WS-STAND-01", "JC-WS-MOUSE-01"],
  ),
  bundle(
    "productivity",
    "jaracharge-productivity",
    "Developer Desk",
    "For developers and designers who plug in a lot of gear.",
    62000,
    ["JC-WS-STAND-01", "JC-CN-HUB-01", "JC-WS-COMBO-01", "JC-WS-MOUSE-01"],
  ),
];
