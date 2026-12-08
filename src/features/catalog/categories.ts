import { BatteryCharging, HardDrive, Headphones, LampDesk, Laptop, Usb, type LucideIcon } from "lucide-react";

/**
 * The six launch categories, used for navigation and the home page until M4 reads
 * categories from the database. Icons stay here either way (keyed by slug).
 */
export const launchCategories = [
  {
    slug: "workspace-essentials",
    name: "Workspace Essentials",
    blurb: "Laptop stands, keyboards, mice, desk mats",
  },
  { slug: "audio-video", name: "Audio & Video", blurb: "Headsets, webcams, microphones" },
  { slug: "connectivity", name: "Connectivity", blurb: "USB-C hubs, adapters, docks" },
  { slug: "power-charging", name: "Power & Charging", blurb: "Mini UPS, power banks, surge protectors" },
  { slug: "storage-memory", name: "Storage & Memory", blurb: "External SSDs, flash drives" },
  { slug: "workspace-lifestyle", name: "Workspace Lifestyle", blurb: "Desk lamps, bags, organisers" },
] as const;

const icons: Record<string, LucideIcon> = {
  "workspace-essentials": Laptop,
  "audio-video": Headphones,
  connectivity: Usb,
  "power-charging": BatteryCharging,
  "storage-memory": HardDrive,
  "workspace-lifestyle": LampDesk,
};

export function categoryIcon(slug: string): LucideIcon {
  return icons[slug] ?? Laptop;
}
