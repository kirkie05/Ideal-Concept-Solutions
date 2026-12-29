import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { EmailDeliveryClient } from "@/components/admin/EmailDeliveryClient";

export const dynamic = "force-dynamic";

export default async function AdminEmailDeliveryPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "EDITOR") redirect("/admin/access-denied");

  const jobs = await prisma.emailJob.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <AdminShell staff={staff}>
      <EmailDeliveryClient
        initialJobs={jobs.map((j) => ({
          id: j.id,
          template: j.template,
          recipientEmail: j.recipientEmail,
          relatedEnquiryId: j.relatedEnquiryId,
          status: j.status,
          attempts: j.attempts,
          lastError: j.lastError,
          lastAttemptAt: j.lastAttemptAt ? j.lastAttemptAt.toISOString() : null,
        }))}
      />
    </AdminShell>
  );
}
