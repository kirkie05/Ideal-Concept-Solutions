import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { SubscribersClient } from "@/components/admin/SubscribersClient";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "EDITOR") redirect("/admin/access-denied");

  const rows = await prisma.subscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell staff={staff}>
      <SubscribersClient
        role={staff.role}
        initialItems={rows.map((s) => ({
          id: s.id,
          name: s.name,
          email: s.email,
          status: s.status,
          source: s.source,
          consentWording: s.consentWording,
          consentVersion: s.consentVersion,
          requestedAt: s.requestedAt.toISOString(),
          confirmedAt: s.confirmedAt ? s.confirmedAt.toISOString() : null,
          unsubscribedAt: s.unsubscribedAt
            ? s.unsubscribedAt.toISOString()
            : null,
        }))}
      />
    </AdminShell>
  );
}
