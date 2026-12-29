import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { TeamClient } from "@/components/admin/TeamClient";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role !== "OWNER_ADMIN") redirect("/admin/access-denied");

  const users = await prisma.staffUser.findMany({
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      enabled: true,
      lastSignInAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <AdminShell staff={staff}>
      <TeamClient
        initialUsers={users.map((u) => ({
          ...u,
          lastSignInAt: u.lastSignInAt ? u.lastSignInAt.toISOString() : null,
        }))}
      />
    </AdminShell>
  );
}
