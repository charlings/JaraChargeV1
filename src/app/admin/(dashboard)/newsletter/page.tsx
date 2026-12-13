import type { Metadata } from "next";
import { Suspense } from "react";
import { Download } from "lucide-react";
import { ListFilters } from "@/components/admin/list-filters";
import { formatWhen } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { RemoveSubscriber } from "@/components/admin/remove-subscriber";
import { Badge, EmptyState, Table, buttonClass } from "@/components/admin/ui";
import { Metric } from "@/components/ui/card";
import { listSubscribers } from "@/features/admin/newsletter";
import { subscriberStats } from "@/features/admin/newsletter-stats";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Newsletter" };

export default function NewsletterPage({ searchParams }: PageProps<"/admin/newsletter">) {
  return (
    <>
      <PageHeader
        title="Newsletter"
        description="People who signed up from the footer or the pop-up. Download the list to send emails from Mailchimp, Brevo or similar."
        actions={
          // A plain link: the file is made on request and must never be prefetched.
          <a href="/admin/newsletter/subscribers.csv" className={buttonClass("secondary", "md")}>
            <Download aria-hidden /> Download CSV
          </a>
        }
      />
      <div className="mt-8">
        <Suspense fallback={<div className="bg-sunken h-64 animate-pulse rounded-xl" />}>
          <Subscribers searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Subscribers({ searchParams }: Pick<PageProps<"/admin/newsletter">, "searchParams">) {
  await requireOwner();
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "";
  // Numbers always cover the whole list; the table follows the search.
  const [all, rows] = await Promise.all([listSubscribers(), q ? listSubscribers(q) : null]);
  const shown = rows ?? all;
  const stats = subscriberStats(all);

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric label="Subscribers" value={stats.total.toLocaleString("en-NG")} />
        <Metric label="Last 30 days" value={stats.lastThirtyDays.toLocaleString("en-NG")} />
        <Metric label="From the pop-up" value={stats.fromPopup.toLocaleString("en-NG")} />
        <Metric label="From the footer" value={stats.fromFooter.toLocaleString("en-NG")} />
      </dl>

      <ListFilters placeholder="Search email" selects={[]} />

      {shown.length === 0 ? (
        <EmptyState
          title={q ? "No one matches" : "No subscribers yet"}
          text={
            q
              ? "Try part of the address, like the name before the @."
              : "Sign-ups from the store's footer and pop-up appear here."
          }
        />
      ) : (
        <Table minWidth={0}>
          <thead>
            <tr>
              <th>Email</th>
              <th className="hidden sm:table-cell">Signed up from</th>
              <th className="hidden sm:table-cell">Date</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.id}>
                <td>
                  <p className="font-medium break-all">{s.email}</p>
                  <p className="text-muted mt-0.5 text-xs sm:hidden">
                    {s.source === "popup" ? "Pop-up" : "Footer"} · {formatWhen(s.created_at)}
                  </p>
                </td>
                <td className="hidden sm:table-cell">
                  <Badge tone={s.source === "popup" ? "violet" : "neutral"}>
                    {s.source === "popup" ? "Pop-up" : "Footer"}
                  </Badge>
                </td>
                <td className="text-muted hidden whitespace-nowrap sm:table-cell">
                  {formatWhen(s.created_at)}
                </td>
                <td className="w-12 text-right">
                  <RemoveSubscriber id={s.id} email={s.email} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {shown.length > 0 && (
        <p className="text-muted text-xs">
          Showing <span className="num">{shown.length}</span> of <span className="num">{stats.total}</span>.
          Remove someone here if they ask to unsubscribe.
        </p>
      )}
    </div>
  );
}
