import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentListClient } from "@/components/admin/ContentListClient";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "OPERATIONS") redirect("/admin/access-denied");

  const rows = await prisma.service.findMany({
    orderBy: { orderIndex: "asc" },
  });

  return (
    <AdminShell staff={staff}>
      <ContentListClient
        type="services"
        heading="Services"
        intro="Manage service descriptions, scope and related work."
        createLabel="Add Service"
        role={staff.role}
        initialItems={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          status: r.status,
          extraMeta: r.enquiryCategory,
          updatedByName: r.updatedByName,
          updatedAt: r.updatedAt.toISOString(),
          version: r.version,
          publicHref: `/services/${r.slug}`,
        }))}
      />
    </AdminShell>
  );
}
