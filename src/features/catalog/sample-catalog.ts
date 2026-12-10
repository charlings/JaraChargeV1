import { cutouts, photos } from "./photos";
import type { BrowseProduct, BundleSummary, CategorySummary, ProductDetail, ProductSummary } from "./types";

/**
 * SAMPLE catalogue shown only when no Supabase project is connected (local dev, design review).
 * Mirrors supabase/sample-data.sql. Prices are placeholders, not supplier quotes.
 */

const sampleCategoryList: Omit<CategorySummary, "description">[] = [
  {
    slug: "workspace-essentials",
    name: "Workspace Essentials",
    blurb: "Stands, keyboards, mice, desk mats",
    imageUrl: cutouts.laptopStand,
  },
  {
    slug: "audio-video",
    name: "Audio & Video",
    blurb: "Headsets, webcams, microphones",
    imageUrl: cutouts.headphones,
  },
  {
    slug: "connectivity",
    name: "Connectivity",
    blurb: "USB-C hubs, adapters, docks",
    imageUrl: cutouts.usbCHub,
  },
  {
    slug: "power-charging",
    name: "Power & Charging",
    blurb: "Mini UPS, power banks, surge protection",
    imageUrl: cutouts.powerBanks,
  },
  {
    slug: "storage-memory",
    name: "Storage & Memory",
    blurb: "Portable SSDs, flash drives",
    imageUrl: cutouts.portableSsd,
  },
  {
    slug: "workspace-lifestyle",
    name: "Workspace Lifestyle",
    blurb: "Desk lamps, bags, organisers",
    imageUrl: cutouts.deskLamp,
  },
];

export const sampleCategories: CategorySummary[] = sampleCategoryList.map((c) => ({
  ...c,
  description: c.blurb,
}));

type SampleInput = Partial<ProductDetail> &
  Pick<ProductSummary, "sku" | "slug" | "name" | "categorySlug" | "price" | "availability">;

function p(input: SampleInput): ProductDetail {
  const category = sampleCategories.find((c) => c.slug === input.categorySlug);
  const imageUrl = input.imageUrl ?? null;
  return {
    id: `sample-${input.sku}`,
    shortDescription: null,
    compareAtPrice: null,
    stockQty: null,
    leadTimeDays: input.availability === "on_order" ? 2 : null,
    imageAlt: input.name,
    brand: null,
    categoryName: category?.name ?? "",
    description: null,
    specs: [],
    images: imageUrl ? [{ url: imageUrl, alt: input.name }] : [],
    ...input,
    imageUrl,
  };
}

export const sampleProducts: ProductDetail[] = [
  p({
    sku: "JC-WS-STAND-01",
    slug: "adjustable-aluminium-laptop-stand",
    name: "Adjustable Aluminium Laptop Stand",
    categorySlug: "workspace-essentials",
    price: 15000,
    compareAtPrice: 18000,
    availability: "in_stock",
    stockQty: 3,
    imageUrl: cutouts.laptopStand,
    shortDescription: "Raises your screen to eye level and folds flat for travel.",
    description:
      "Lift your laptop so the top of the screen sits near eye level, which takes strain off your neck on long days. The open frame lets air flow under the laptop, and it folds flat to carry to a hub or café.",
    specs: [
      { key: "Material", value: "Aluminium alloy" },
      { key: "Fits", value: "10 to 17 inch laptops" },
      { key: "Max load", value: "10 kg" },
      { key: "Height", value: "Adjustable, 6 positions" },
    ],
  }),
  p({
    sku: "JC-WS-COMBO-01",
    slug: "wireless-keyboard-and-mouse-combo",
    name: "Wireless Keyboard and Mouse Combo",
    categorySlug: "workspace-essentials",
    price: 16500,
    availability: "on_order",
    imageUrl: cutouts.keyboardMouseCombo,
    shortDescription: "Quiet keys and a mouse on one USB receiver.",
    specs: [
      { key: "Connection", value: "2.4 GHz USB receiver" },
      { key: "Layout", value: "UK/US QWERTY" },
      { key: "Power", value: "AAA batteries" },
    ],
  }),
  p({
    sku: "JC-AV-HEADSET-01",
    slug: "over-ear-wired-headphones",
    name: "Over-Ear Wired Headphones",
    categorySlug: "audio-video",
    price: 25000,
    availability: "limited_stock",
    stockQty: 2,
    imageUrl: cutouts.headphones,
    shortDescription: "Soft ear cushions for long listening and focus time.",
    specs: [
      { key: "Connection", value: "3.5 mm jack" },
      { key: "Cable", value: "1.2 m" },
    ],
  }),
  p({
    sku: "JC-AV-WEBCAM-01",
    slug: "1080p-webcam-with-microphone",
    name: "1080p Webcam with Microphone",
    categorySlug: "audio-video",
    price: 28000,
    availability: "on_order",
    leadTimeDays: 3,
    imageUrl: cutouts.webcam,
    shortDescription: "Sharp video for interviews and meetings.",
    specs: [
      { key: "Resolution", value: "1920 × 1080 at 30 fps" },
      { key: "Microphone", value: "Built-in" },
      { key: "Mount", value: "Monitor clip and tripod thread" },
    ],
  }),
  p({
    sku: "JC-CN-HUB-01",
    slug: "6-in-1-usb-c-hub",
    name: "6-in-1 USB-C Hub",
    categorySlug: "connectivity",
    price: 19500,
    availability: "in_stock",
    stockQty: 4,
    imageUrl: cutouts.usbCHub,
    shortDescription: "HDMI, USB-A, SD and charging from one port.",
    specs: [
      { key: "Ports", value: "HDMI 4K, 2 × USB-A, SD, microSD, USB-C PD" },
      { key: "Charging pass-through", value: "Up to 100 W" },
    ],
  }),
  p({
    sku: "JC-PW-UPS-01",
    slug: "mini-dc-ups-for-wifi-router",
    name: "Mini DC UPS for Wi-Fi Router",
    categorySlug: "power-charging",
    price: 29000,
    availability: "on_order",
    imageUrl: cutouts.miniUps,
    shortDescription: "Keeps your router online when the light goes.",
    description:
      "Plug your router into this small battery and it keeps running through outages, so calls and uploads don't drop. Check your router's voltage before ordering; we'll confirm compatibility on WhatsApp.",
    specs: [
      { key: "Outputs", value: "5 V / 9 V / 12 V DC" },
      { key: "Capacity", value: "10,400 mAh" },
      { key: "Backup time", value: "Depends on your router, typically 4 to 6 hours" },
    ],
  }),
  p({
    sku: "JC-PW-BANK-01",
    slug: "20000mah-laptop-power-bank-65w",
    name: "20,000 mAh Laptop Power Bank (65 W)",
    categorySlug: "power-charging",
    price: 48000,
    availability: "on_order",
    leadTimeDays: 3,
    imageUrl: cutouts.powerBanks,
    shortDescription: "Charges USB-C laptops and phones on the go.",
    specs: [
      { key: "Capacity", value: "20,000 mAh" },
      { key: "Max output", value: "65 W USB-C" },
    ],
  }),
  p({
    sku: "JC-ST-SSD-01",
    slug: "portable-ssd-500gb-usb-c",
    name: "Portable SSD 500 GB (USB-C)",
    categorySlug: "storage-memory",
    price: 65000,
    availability: "on_order",
    leadTimeDays: 3,
    imageUrl: cutouts.portableSsd,
    shortDescription: "Fast backups and file transfers in your pocket.",
    specs: [
      { key: "Capacity", value: "500 GB" },
      { key: "Interface", value: "USB 3.2 Gen 2, USB-C" },
    ],
  }),
  p({
    sku: "JC-WS-MOUSE-01",
    slug: "ergonomic-trackball-mouse",
    name: "Ergonomic Trackball Mouse",
    categorySlug: "workspace-essentials",
    price: 14000,
    availability: "on_order",
    imageUrl: cutouts.ergonomicMouse,
    shortDescription: "Move the cursor with your thumb, not your wrist.",
  }),
  p({
    sku: "JC-WS-KEYB-01",
    slug: "compact-mechanical-keyboard-65",
    name: "Compact Mechanical Keyboard (65%)",
    categorySlug: "workspace-essentials",
    price: 22000,
    availability: "on_order",
    imageUrl: cutouts.compactKeyboard,
    shortDescription: "Small footprint, satisfying keys.",
  }),
  p({
    sku: "JC-LS-LAMP-01",
    slug: "led-desk-lamp-with-usb-port",
    name: "LED Desk Lamp with USB Port",
    categorySlug: "workspace-lifestyle",
    price: 15000,
    availability: "on_order",
    imageUrl: cutouts.deskLamp,
    shortDescription: "Dimmable, with warm and cool modes.",
  }),
  p({
    sku: "JC-CN-HDMI-01",
    slug: "usb-c-to-hdmi-adapter-4k",
    name: "USB-C to HDMI Adapter (4K)",
    categorySlug: "connectivity",
    price: 9500,
    availability: "on_order",
  }),
  p({
    sku: "JC-PW-SURGE-01",
    slug: "surge-protector-extension-6-way",
    name: "Surge Protector Extension (6 Way)",
    categorySlug: "power-charging",
    price: 12000,
    availability: "on_order",
  }),
  p({
    sku: "JC-AV-MIC-01",
    slug: "usb-condenser-microphone",
    name: "USB Condenser Microphone",
    categorySlug: "audio-video",
    price: 32000,
    availability: "on_order",
    leadTimeDays: 3,
  }),
  p({
    sku: "JC-LS-BAG-01",
    slug: "professional-laptop-backpack",
    name: "Professional Laptop Backpack",
    categorySlug: "workspace-lifestyle",
    price: 28000,
    availability: "out_of_stock",
  }),
];

const bySku = (sku: string) => sampleProducts.find((x) => x.sku === sku)!;

function bundle(
  id: string,
  slug: string,
  name: string,
  description: string,
  price: number,
  skus: string[],
  imageUrl: string,
): BundleSummary {
  const items = skus.map(bySku);
  return {
    id: `sample-${id}`,
    slug,
    name,
    description,
    imageUrl,
    price,
    itemsTotal: items.reduce((n, i) => n + i.price, 0),
    items: items.map((i) => ({
      name: i.name,
      slug: i.slug,
      quantity: 1,
      price: i.price,
      imageUrl: i.imageUrl,
      availability: i.availability,
    })),
  };
}

export const sampleBundles: BundleSummary[] = [
  bundle(
    "starter",
    "jaracharge-starter",
    "Starter Desk",
    "Starting a remote job? Lift your screen to eye level and type in comfort from day one.",
    49500,
    ["JC-WS-STAND-01", "JC-WS-COMBO-01", "JC-WS-KEYB-01"],
    photos.deskLaptopStand,
  ),
  bundle(
    "professional",
    "jaracharge-professional",
    "Call Ready",
    "For support agents and VAs on calls all day: clear audio, a sharp webcam and a desk that saves your neck.",
    77000,
    ["JC-AV-HEADSET-01", "JC-AV-WEBCAM-01", "JC-WS-STAND-01", "JC-WS-MOUSE-01"],
    photos.workerVideoCall,
  ),
  bundle(
    "productivity",
    "jaracharge-productivity",
    "Developer Desk",
    "One cable to your laptop, everything else plugged into the hub. Built for long build-and-ship days.",
    62000,
    ["JC-WS-STAND-01", "JC-CN-HUB-01", "JC-WS-COMBO-01", "JC-WS-MOUSE-01"],
    photos.developerDesk,
  ),
  bundle(
    "power",
    "power-backup-kit",
    "Power Backup Kit",
    "Keep your router online and your laptop charged when the light goes. Work through the outage.",
    71000,
    ["JC-PW-UPS-01", "JC-PW-BANK-01"],
    photos.nightDesk,
  ),
];

/** Sample products in the shape the shop browses. */
export const sampleBrowseProducts: BrowseProduct[] = sampleProducts.map((p, i) => ({
  ...p,
  tags: [],
  isFeatured: i < 8,
  createdAt: new Date(Date.UTC(2026, 11, 1) - i * 86_400_000).toISOString(),
  updatedAt: new Date(Date.UTC(2026, 11, 1)).toISOString(),
}));
