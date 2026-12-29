import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { EnquiryDetailClient } from "@/components/admin/EnquiryDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "EDITOR") redirect("/admin/access-denied");

  const { id } = await params;
  const [enquiry, staffOptions] = await Promise.all([
    prisma.enquiry.findUnique({
      where: { id },
      include: {
        notes: {
          include: { author: { select: { displayName: true, role: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.staffUser.findMany({
      where: { enabled: true },
      select: { id: true, displayName: true, role: true },
      orderBy: { displayName: "asc" },
    }),
  ]);

  if (!enquiry) notFound();

  return (
    <AdminShell staff={staff}>
      <EnquiryDetailClient
        initialEnquiry={{
          ...enquiry,
          createdAt: enquiry.createdAt.toISOString(),
          notes: enquiry.notes.map((n) => ({
            id: n.id,
            body: n.body,
            createdAt: n.createdAt.toISOString(),
            author: n.author,
          })),
        }}
        staffOptions={staffOptions}
      />
    </AdminShell>
  );
}
