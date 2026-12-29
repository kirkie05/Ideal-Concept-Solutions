import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminHistoryAndReviewPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "OPERATIONS") redirect("/admin/access-denied");

  const [
    revisions,
    reviewContent,
    reviewServices,
    reviewProjects,
    reviewProducts,
    reviewArticles,
  ] = await Promise.all([
    prisma.contentRevision.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.siteContentRecord.findMany({ where: { status: "IN_REVIEW" } }),
    prisma.service.findMany({ where: { status: "IN_REVIEW" } }),
    prisma.project.findMany({ where: { status: "IN_REVIEW" } }),
    prisma.product.findMany({ where: { status: "IN_REVIEW" } }),
    prisma.article.findMany({ where: { status: "IN_REVIEW" } }),
  ]);

  const queue = [
    ...reviewContent.map((x) => ({ type: "content", id: x.id, title: x.title, by: x.updatedByName })),
    ...reviewServices.map((x) => ({ type: "services", id: x.id, title: x.title, by: x.updatedByName })),
    ...reviewProjects.map((x) => ({ type: "projects", id: x.id, title: x.title, by: x.updatedByName })),
    ...reviewProducts.map((x) => ({ type: "products", id: x.id, title: x.title, by: x.updatedByName })),
    ...reviewArticles.map((x) => ({ type: "insights", id: x.id, title: x.title, by: x.updatedByName })),
  ];

  return (
    <AdminShell staff={staff}>
      <div className="space-y-12">
        {/* Content Awaiting Review */}
        <section className="space-y-5">
          <div className="border-b border-white/[0.08] pb-5">
            <p className="mono-kicker text-[#f59e0b]">PUBLICATION WORKFLOW</p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              Content Awaiting Review
            </h1>
            <p className="text-sm text-[#9aa7ba] mt-1">
              Review submitted drafts before publication.
            </p>
          </div>

          {queue.length === 0 ? (
            <div className="daw-chassis p-8 text-sm text-[#9aa7ba]">
              There are no drafts awaiting review.
            </div>
          ) : (
            <div className="daw-chassis divide-y divide-white/[0.07]">
              {queue.map((q) => (
                <div
                  key={`${q.type}-${q.id}`}
                  className="p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-medium text-[#f3f5f8]">{q.title}</p>
                    <p className="font-mono text-xs text-[#6c7a8e]">
                      {q.type.toUpperCase()} · Submitted by {q.by}
                    </p>
                  </div>
                  <Link
                    href={`/admin/editor/${q.type}/${q.id}`}
                    className="daw-cta-primary text-xs py-2"
                  >
                    Open Draft
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Global Revision History */}
        <section className="space-y-5">
          <div>
            <p className="mono-kicker text-[#38e8ff]">VERSIONING</p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">
              Revision History
            </h2>
            <p className="text-sm text-[#9aa7ba] mt-1">
              Review changes and open any record&apos;s History tab to restore a
              previous version as a new revision.
            </p>
          </div>

          {revisions.length === 0 ? (
            <div className="daw-chassis p-8 text-sm text-[#9aa7ba]">
              No revisions recorded yet.
            </div>
          ) : (
            <div className="daw-chassis overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] font-mono text-[11px] uppercase text-[#6c7a8e]">
                    <th className="py-3.5 px-5">Version</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Changed By</th>
                    <th className="py-3.5 px-4">Change Summary</th>
                    <th className="py-3.5 px-4">Changed On</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {revisions.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3.5 px-5 font-mono text-[#38e8ff]">
                        v{r.version}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs uppercase text-[#9aa7ba]">
                        {r.entityType}
                      </td>
                      <td className="py-3.5 px-4 text-[#f3f5f8]">
                        {r.authorName}
                      </td>
                      <td className="py-3.5 px-4 text-[#9aa7ba]">
                        {r.changeSummary}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#6c7a8e]">
                        {r.createdAt.toLocaleString("en-GB")}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          href={`/admin/editor/${r.entityType}/${r.entityId}`}
                          className="border border-white/15 px-3 py-1.5 font-mono text-[11px] text-[#f3f5f8] hover:border-[#38e8ff]"
                        >
                          Open Record
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
