import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const staff = await getCurrentStaff();
  if (!staff) {
    redirect("/admin/sign-in");
  }

  const [
    newEnquiries,
    openEnquiries,
    publishedProducts,
    confirmedSubscribers,
    outboundClicks,
    failedEmails,
    recentEnquiries,
    inReviewArticles,
    inReviewProjects,
    failedJobs,
    recentRevisions,
  ] = await Promise.all([
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.enquiry.count({
      where: {
        status: { in: ["NEW", "ASSIGNED", "IN_PROGRESS", "AWAITING_CLIENT"] },
      },
    }),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.subscriber.count({ where: { status: "ACTIVE" } }),
    prisma.outboundClick.count(),
    prisma.emailJob.count({
      where: { status: { in: ["FAILED", "RETRY_EXHAUSTED"] } },
    }),
    staff.role !== "EDITOR"
      ? prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 })
      : Promise.resolve([]),
    prisma.article.findMany({ where: { status: "IN_REVIEW" }, take: 5 }),
    prisma.project.findMany({ where: { status: "IN_REVIEW" }, take: 5 }),
    staff.role !== "EDITOR"
      ? prisma.emailJob.findMany({
          where: { status: { in: ["FAILED", "RETRY_EXHAUSTED"] } },
          orderBy: { createdAt: "desc" },
          take: 5,
        })
      : Promise.resolve([]),
    prisma.contentRevision.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const reviewCount = inReviewArticles.length + inReviewProjects.length;

  const metrics = [
    { label: "NEW ENQUIRIES", value: newEnquiries, accent: "#ff3b9a" },
    { label: "OPEN ENQUIRIES", value: openEnquiries, accent: "#ff3b9a" },
    { label: "PUBLISHED PRODUCTS", value: publishedProducts, accent: "#38e8ff" },
    { label: "CONFIRMED SUBSCRIBERS", value: confirmedSubscribers, accent: "#8b5cf6" },
    { label: "OUTBOUND PURCHASE CLICKS", value: outboundClicks, accent: "#38e8ff" },
    { label: "EMAIL JOBS NEEDING ATTENTION", value: failedEmails, accent: "#f59e0b" },
  ];

  return (
    <AdminShell staff={staff}>
      <div className="space-y-10">
        {/* Header */}
        <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-kicker text-[#38e8ff]">WORKSPACE OVERVIEW</p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              Overview
            </h1>
            <p className="text-sm text-[#9aa7ba] mt-1">
              Review enquiries, publishing activity and delivery issues.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {staff.role !== "EDITOR" && (
              <Link href="/admin/enquiries" className="daw-cta-primary text-xs py-2.5">
                <span>View Enquiries</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#38e8ff]" />
              </Link>
            )}
            {staff.role !== "OPERATIONS" && (
              <Link href="/admin/history" className="daw-cta-secondary text-xs py-2.5">
                <span>Review Content</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* 6 Real Honest Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((m) => (
            <div key={m.label} className="daw-chassis p-6 space-y-3">
              <p
                className="mono-kicker text-[10px]"
                style={{ color: m.accent }}
              >
                {m.label}
              </p>
              <p className="font-display font-extrabold text-4xl text-[#f3f5f8] tabular-nums">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        <p className="border border-white/10 bg-[#0c1017] px-4 py-3 text-xs font-mono text-[#9aa7ba]">
          Purchase clicks show visits to external sales pages. They do not
          confirm orders or revenue.
        </p>

        {/* 2x2 Operational Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Enquiries */}
          {staff.role !== "EDITOR" && (
            <section className="daw-chassis p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-[#f3f5f8]">
                  Recent Enquiries
                </h2>
                <Link
                  href="/admin/enquiries"
                  className="mono-kicker text-[10px] text-[#38e8ff] hover:underline"
                >
                  View Enquiries →
                </Link>
              </div>
              {recentEnquiries.length === 0 ? (
                <p className="text-sm text-[#6c7a8e] py-4">
                  There is no activity to display for this period.
                </p>
              ) : (
                <ul className="divide-y divide-white/[0.07]">
                  {recentEnquiries.map((e) => (
                    <li key={e.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/admin/enquiries/${e.id}`}
                          className="text-sm font-medium text-[#f3f5f8] hover:text-[#38e8ff] block truncate"
                        >
                          {e.name}
                          {e.organisation ? ` · ${e.organisation}` : ""}
                        </Link>
                        <p className="font-mono text-[11px] text-[#6c7a8e]">
                          {e.category} · {e.status}
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-[#6c7a8e] shrink-0">
                        {e.createdAt.toLocaleDateString("en-GB")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Content Awaiting Review */}
          <section className="daw-chassis p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#f3f5f8]">
                Content Awaiting Review
              </h2>
              {staff.role !== "OPERATIONS" && (
                <Link
                  href="/admin/history"
                  className="mono-kicker text-[10px] text-[#38e8ff] hover:underline"
                >
                  Review Content →
                </Link>
              )}
            </div>
            {reviewCount === 0 ? (
              <p className="text-sm text-[#6c7a8e] py-4">
                There is no activity to display for this period.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.07] text-sm">
                {inReviewArticles.map((a) => (
                  <li key={a.id} className="py-3 flex justify-between">
                    <span>Article: {a.title}</span>
                    <Link
                      href={`/admin/editor/insights/${a.id}`}
                      className="text-[#38e8ff] font-mono text-xs"
                    >
                      Open →
                    </Link>
                  </li>
                ))}
                {inReviewProjects.map((p) => (
                  <li key={p.id} className="py-3 flex justify-between">
                    <span>Project: {p.title}</span>
                    <Link
                      href={`/admin/editor/projects/${p.id}`}
                      className="text-[#38e8ff] font-mono text-xs"
                    >
                      Open →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Delivery Alerts */}
          {staff.role !== "EDITOR" && (
            <section className="daw-chassis p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-[#f3f5f8]">
                  Delivery Alerts
                </h2>
                <Link
                  href="/admin/email-delivery"
                  className="mono-kicker text-[10px] text-[#f59e0b] hover:underline"
                >
                  Check Email Delivery →
                </Link>
              </div>
              {failedJobs.length === 0 ? (
                <p className="text-sm text-[#6c7a8e] py-4">
                  No unresolved delivery failures.
                </p>
              ) : (
                <ul className="divide-y divide-white/[0.07]">
                  {failedJobs.map((j) => (
                    <li key={j.id} className="py-3 text-sm">
                      <p className="text-[#f3f5f8]">{j.template}</p>
                      <p className="font-mono text-[11px] text-[#ff3b9a]">
                        {j.status} · {j.lastError}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Recent Publishing Activity */}
          <section className="daw-chassis p-6 space-y-5">
            <h2 className="font-display font-bold text-lg text-[#f3f5f8]">
              Recent Publishing Activity
            </h2>
            {recentRevisions.length === 0 ? (
              <p className="text-sm text-[#6c7a8e] py-4">
                There is no activity to display for this period.
              </p>
            ) : (
              <ul className="divide-y divide-white/[0.07]">
                {recentRevisions.map((rev) => (
                  <li key={rev.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="text-[#f3f5f8] truncate">
                        {rev.changeSummary || `Updated ${rev.entityType}`}
                      </p>
                      <p className="font-mono text-[11px] text-[#6c7a8e]">
                        {rev.entityType} · v{rev.version} · {rev.authorName}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-[#6c7a8e] shrink-0">
                      {rev.createdAt.toLocaleDateString("en-GB")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
