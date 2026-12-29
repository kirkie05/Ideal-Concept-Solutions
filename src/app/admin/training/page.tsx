import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentListClient } from "@/components/admin/ContentListClient";

export const dynamic = "force-dynamic";

export default async function AdminTrainingPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "OPERATIONS") redirect("/admin/access-denied");

  const rows = await prisma.trainingProgramme.findMany({
    include: { cohorts: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <AdminShell staff={staff}>
      <ContentListClient
        type="training"
        heading="Training"
        intro="Manage programmes and their confirmed cohorts."
        createLabel="Add Programme"
        role={staff.role}
        initialItems={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          status: r.status,
          extraMeta: `${r.cohorts.length} cohort(s)`,
          updatedByName: r.updatedByName,
          updatedAt: r.updatedAt.toISOString(),
          version: r.version,
          publicHref: `/training/${r.slug}`,
        }))}
      />
    </AdminShell>
  );
}
