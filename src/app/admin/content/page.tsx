import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentListClient } from "@/components/admin/ContentListClient";

export const dynamic = "force-dynamic";

export default async function AdminWebsiteContentPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "OPERATIONS") redirect("/admin/access-denied");

  const rows = await prisma.siteContentRecord.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <AdminShell staff={staff}>
      <ContentListClient
        type="content"
        heading="Website Content"
        intro="Manage company information, page sections and approved policy content."
        createLabel="Add Content Record"
        role={staff.role}
        initialItems={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          status: r.status,
          extraMeta: r.sectionKey,
          updatedByName: r.updatedByName,
          updatedAt: r.updatedAt.toISOString(),
          version: r.version,
          publicHref: r.sectionKey === "policy" ? `/${r.slug}` : undefined,
        }))}
      />
    </AdminShell>
  );
}
