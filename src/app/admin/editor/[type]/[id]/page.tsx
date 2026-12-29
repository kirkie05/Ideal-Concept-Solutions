import React from "react";
import { notFound, redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentEditorClient } from "@/components/admin/ContentEditorClient";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = [
  "content",
  "services",
  "projects",
  "products",
  "training",
  "events",
  "insights",
] as const;

type EditorType = (typeof ALLOWED_TYPES)[number];

export default async function AdminEditorPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role === "OPERATIONS") redirect("/admin/access-denied");

  const { type, id } = await params;
  if (!ALLOWED_TYPES.includes(type as EditorType)) {
    notFound();
  }

  const typed = type as EditorType;
  const isNew = id === "new";

  let item: Record<string, unknown> = { status: "DRAFT", version: 1 };
  let revisions: {
    id: string;
    version: number;
    changeSummary: string;
    authorName: string;
    createdAt: string;
  }[] = [];

  if (!isNew) {
    let found: unknown = null;
    switch (typed) {
      case "content":
        found = await prisma.siteContentRecord.findUnique({ where: { id } });
        break;
      case "services":
        found = await prisma.service.findUnique({ where: { id } });
        break;
      case "projects":
        found = await prisma.project.findUnique({ where: { id } });
        break;
      case "products":
        found = await prisma.product.findUnique({ where: { id } });
        break;
      case "training":
        found = await prisma.trainingProgramme.findUnique({
          where: { id },
          include: { cohorts: { orderBy: { createdAt: "desc" } } },
        });
        break;
      case "events":
        found = await prisma.event.findUnique({ where: { id } });
        break;
      case "insights":
        found = await prisma.article.findUnique({ where: { id } });
        break;
    }

    if (!found) notFound();
    item = JSON.parse(JSON.stringify(found));

    const revs = await prisma.contentRevision.findMany({
      where: { entityType: typed, entityId: id },
      orderBy: { version: "desc" },
    });
    revisions = revs.map((r) => ({
      id: r.id,
      version: r.version,
      changeSummary: r.changeSummary,
      authorName: r.authorName,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  return (
    <AdminShell staff={staff}>
      <ContentEditorClient
        type={typed}
        isNew={isNew}
        role={staff.role}
        initialItem={item}
        initialRevisions={revisions}
      />
    </AdminShell>
  );
}
