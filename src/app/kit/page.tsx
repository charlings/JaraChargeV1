import {
  ArrowRight,
  Download,
  LogOut,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Badge, Kbd } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Metric } from "@/components/ui/card";
import { EmptyState, Note, Skeleton } from "@/components/ui/feedback";
import { Checkbox, Field, Input, NairaInput, Select, Switch, Textarea } from "@/components/ui/field";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { Code, Price } from "@/components/ui/price";
import { Table } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";

/*
 * Design kit: every shared component, in light and dark, for review on preview deployments.
 * Never shown on the live site.
 */

export const metadata: Metadata = { title: "Design kit", robots: { index: false, follow: false } };

const swatches = [
  { name: "White", token: "surface", hex: "#FFFFFF" },
  { name: "Subtle", token: "subtle", hex: "#F8FAFC" },
  { name: "Sunken", token: "sunken", hex: "#F1F5F9" },
  { name: "Hairline", token: "hairline", hex: "#E2E8F0" },
  { name: "Muted text", token: "muted", hex: "#5B6779" },
  { name: "Obsidian", token: "fg", hex: "#09090B" },
  { name: "Charge green", token: "accent", hex: "#047857" },
];

export default function KitPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <main className="bg-subtle min-h-screen">
      <header className="border-hairline bg-surface border-b">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5">
          <div>
            <p className="text-muted text-[13px]">JaraCharge</p>
            <h1 className="text-fg text-xl font-semibold">Design kit</h1>
          </div>
          <p className="text-muted hidden text-[13px] sm:block">Preview only. Not on the live site.</p>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-6 py-10">
        <Foundations />
        <div className="mt-12 grid gap-6 xl:grid-cols-2">
          <Sheet label="Light" />
          <Sheet label="Dark (admin)" dark />
        </div>
        <StoreSample />
      </div>
    </main>
  );
}

function SectionTitle({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="text-fg text-[15px] font-semibold">{children}</h2>
      {note && <p className="text-muted text-[13px]">{note}</p>}
    </div>
  );
}

function Foundations() {
  return (
    <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <Card
        title="Colour"
        description="Neutral surfaces, hairlines, one accent for primary actions and active states."
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {swatches.map((s) => (
            <li key={s.token}>
              <div
                className="border-hairline h-16 rounded-lg border"
                style={{ background: s.hex }}
                aria-hidden
              />
              <p className="text-fg mt-2 text-[13px] font-medium">{s.name}</p>
              <p className="num text-muted text-xs">{s.hex}</p>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Type" description="Inter for words, JetBrains Mono for numbers and codes.">
        <div className="space-y-4">
          <p className="text-fg text-[44px] leading-[1.02] font-semibold tracking-[-0.035em]">
            Work anywhere.
          </p>
          <p className="text-fg text-[28px] leading-tight font-semibold tracking-[-0.025em]">
            Fully charged.
          </p>
          <p className="text-fg text-[17px] leading-relaxed">
            Laptop stands, headsets and backup power, checked before they ship.
          </p>
          <p className="text-muted text-[13px]">Small text, notes and captions.</p>
          <div className="border-hairline flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t pt-4">
            <Price amount={38500} className="text-fg text-2xl font-medium" />
            <Price amount={45000} strike className="text-base" />
            <Code className="text-muted text-[13px]">JC-WS-STAND-01</Code>
            <Code className="text-fg text-[13px]">JC-2026-0042</Code>
          </div>
        </div>
      </Card>
    </section>
  );
}

function Sheet({ label, dark = false }: { label: string; dark?: boolean }) {
  return (
    <div className={dark ? "dark min-w-0" : "min-w-0"}>
      <div className="bg-subtle border-hairline rounded-[16px] border p-5 sm:p-6">
        <SectionTitle note={dark ? "Admin can switch to this" : undefined}>{label}</SectionTitle>

        <div className="space-y-5">
          <Card title="Buttons">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button>
                <Plus aria-hidden /> New product
              </Button>
              <Button variant="secondary">
                <Download aria-hidden /> Export
              </Button>
              <Button variant="inverse">Mark shipped</Button>
              <Button variant="ghost">Cancel</Button>
              <Button variant="danger-ghost">Remove</Button>
              <Button pending>Saving</Button>
              <Button size="sm" variant="secondary">
                Small
              </Button>
              <Button size="icon" variant="secondary" aria-label="Settings">
                <Settings aria-hidden />
              </Button>
            </div>
          </Card>

          <dl className="grid gap-3 sm:grid-cols-3">
            <Metric label="Paid this month" value={<Price amount={1284500} />} delta={0.18} />
            <Metric label="Orders today" value="12" delta={-0.07} note="4 waiting on you" />
            <Metric label="Margin" value="24%" delta={0} />
          </dl>

          <Card title="Form" description="Hairline fields, accent focus ring.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id={`${label}-name`} label="Product name">
                <Input id={`${label}-name`} defaultValue="Adjustable Aluminium Laptop Stand" />
              </Field>
              <Field id={`${label}-price`} label="Price">
                <NairaInput id={`${label}-price`} defaultValue="38,500" />
              </Field>
              <Field id={`${label}-avail`} label="Availability">
                <Select id={`${label}-avail`} defaultValue="in_stock">
                  <option value="in_stock">In stock</option>
                  <option value="on_order">Ships on order</option>
                </Select>
              </Field>
              <Field id={`${label}-sku`} label="SKU" error="That SKU is already used by another product.">
                <Input id={`${label}-sku`} defaultValue="JC-WS-STAND-01" aria-invalid className="num" />
              </Field>
              <Field id={`${label}-desc`} label="Short description" optional className="sm:col-span-2">
                <Textarea id={`${label}-desc`} rows={2} defaultValue="Raises your screen to eye level." />
              </Field>
              <label className="text-fg flex items-center gap-2.5 text-sm">
                <Checkbox defaultChecked /> Show on the store
              </label>
              <label className="text-fg flex items-center gap-2.5 text-sm">
                <Switch defaultChecked /> Featured
              </label>
            </div>
          </Card>

          <Card title="Badges and notes">
            <div className="flex flex-wrap gap-2">
              <Badge tone="amber">Pending</Badge>
              <Badge tone="blue">Awaiting payment</Badge>
              <Badge tone="violet">Processing</Badge>
              <Badge tone="green">Delivered</Badge>
              <Badge tone="red">Cancelled</Badge>
              <Badge>Draft</Badge>
              <Badge tone="accent">Featured</Badge>
            </div>
            <div className="mt-4 space-y-2.5">
              <Note tone="amber" icon={<Truck aria-hidden />}>
                Add and save the delivery fee before sending payment details.
              </Note>
              <Note tone="accent" icon={<ShieldCheck aria-hidden />}>
                All 9 inspection checks done. Ready for dispatch.
              </Note>
            </div>
          </Card>

          <Table minWidth={520}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["JC-2026-0042", "Adaeze Okafor", "Awaiting payment", "blue", 41500],
                ["JC-2026-0041", "Tunde Bakare", "Processing", "violet", 126000],
                ["JC-2026-0040", "Kemi Bello", "Delivered", "green", 18200],
              ].map(([ref, name, status, tone, total]) => (
                <tr key={ref as string}>
                  <td className="num text-fg">{ref}</td>
                  <td className="text-fg">{name}</td>
                  <td>
                    <Badge tone={tone as "blue"}>{status}</Badge>
                  </td>
                  <td className="text-right">
                    <Price amount={total as number} className="text-fg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          <Card title="Tabs, menu, keys">
            <div className="flex flex-wrap items-center gap-3">
              <div className="border-hairline bg-surface text-muted flex h-9 w-64 items-center gap-2 rounded-lg border px-3 text-[13px]">
                <Search className="size-4" aria-hidden /> Search orders, products
                <span className="ml-auto flex gap-1">
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              </div>
              <Menu
                label="Account"
                trigger={
                  <span className="border-hairline bg-surface text-fg hover:bg-subtle flex h-9 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium">
                    <User className="size-4" aria-hidden /> Charles
                  </span>
                }
              >
                <MenuItem>
                  <User aria-hidden /> Account
                </MenuItem>
                <MenuItem>
                  <Settings aria-hidden /> Settings
                </MenuItem>
                <MenuSeparator />
                <MenuItem>
                  <LogOut aria-hidden /> Sign out
                </MenuItem>
              </Menu>
            </div>
            <Tabs
              className="mt-5"
              tabs={[
                {
                  id: "description",
                  label: "Description",
                  content: (
                    <p className="text-muted text-sm">Raises your laptop 15 cm, folds flat for travel.</p>
                  ),
                },
                {
                  id: "specs",
                  label: "Specs",
                  content: <p className="text-muted text-sm">Aluminium, 1.1 kg.</p>,
                },
                {
                  id: "delivery",
                  label: "Delivery",
                  content: <p className="text-muted text-sm">1–2 days in Lagos.</p>,
                },
              ]}
            />
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <EmptyState
              icon={<Package aria-hidden />}
              title="No orders yet"
              text="New orders show up here as soon as a customer checks out."
            />
            <div
              className="border-hairline bg-surface rounded-card space-y-3 border p-5"
              aria-label="Loading"
            >
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-4/5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A taste of the storefront in the new style: a product card row. Full pages come later. */
function StoreSample() {
  const items = [
    {
      name: "Adjustable Aluminium Laptop Stand",
      price: 15000,
      was: 18000,
      img: "/sample/laptop-stand.webp",
      tag: "In stock",
    },
    { name: "6-in-1 USB-C Hub", price: 19500, img: "/sample/usb-c-hub.webp", tag: "In stock" },
    {
      name: "Over-Ear Wired Headphones",
      price: 25000,
      img: "/sample/headphones-white.webp",
      tag: "Ships in 3 days",
    },
    {
      name: "Mini DC UPS for Wi-Fi Router",
      price: 29000,
      img: "/sample/mini-ups.webp",
      tag: "Only a few left",
    },
  ];
  return (
    <section className="mt-12">
      <SectionTitle note="Store direction. Pages are redesigned in later steps.">Storefront</SectionTitle>
      <div className="bg-surface border-hairline rounded-[16px] border p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-fg text-[32px] leading-tight font-semibold tracking-[-0.03em] sm:text-[40px]">
              Picked for remote work.
            </h3>
            <p className="text-muted mt-2 text-[17px]">The essentials, tested before they leave us.</p>
          </div>
          <Button variant="secondary">
            Shop all <ArrowRight aria-hidden />
          </Button>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((p) => (
            <li key={p.name} className="group">
              <div className="bg-sunken relative aspect-square overflow-hidden rounded-[14px]">
                <Image
                  src={p.img}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-contain p-8 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <p className="text-muted mt-4 text-xs">{p.tag}</p>
              <p className="text-fg mt-1 text-[15px] leading-snug font-medium">{p.name}</p>
              <p className="mt-1.5 flex items-baseline gap-2">
                <Price amount={p.price} className="text-fg text-[15px]" />
                {p.was && <Price amount={p.was} strike className="text-[13px]" />}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
