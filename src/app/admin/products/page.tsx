import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentListClient } from "@/components/admin/ContentListClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "OPERATIONS") redirect("/admin/access-denied");

  const rows = await prisma.product.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <AdminShell staff={staff}>
      <ContentListClient
        type="products"
        heading="Products"
        intro="Manage publication details, previews and external purchase links."
        createLabel="Add Product"
        role={staff.role}
        initialItems={rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          status: r.status,
          extraMeta: `${r.productType} · ${r.availability}`,
          updatedByName: r.updatedByName,
          updatedAt: r.updatedAt.toISOString(),
          version: r.version,
          publicHref: `/store/${r.slug}`,
        }))}
      />
    </AdminShell>
  );
}
