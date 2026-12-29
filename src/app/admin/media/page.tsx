import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaLibraryClient } from "@/components/admin/MediaLibraryClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");

  const items = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell staff={staff}>
      <MediaLibraryClient
        role={staff.role}
        initialItems={items.map((m) => ({
          id: m.id,
          displayName: m.displayName,
          fileName: m.fileName,
          mimeType: m.mimeType,
          sizeBytes: m.sizeBytes,
          purpose: m.purpose,
          visibility: m.visibility,
          rightsStatus: m.rightsStatus,
          altText: m.altText,
          caption: m.caption,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </AdminShell>
  );
}
