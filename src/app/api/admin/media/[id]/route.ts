import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { logAudit, requireApiStaff } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { id } = await context.params;
  const body = (await req.json()) as Record<string, unknown>;
  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  const purpose = String(body.purpose ?? existing.purpose);
  const visibility =
    purpose === "RESTRICTED_SOURCE"
      ? "RESTRICTED"
      : String(body.visibility ?? existing.visibility);

  const updated = await prisma.mediaAsset.update({
    where: { id },
    data: {
      displayName: String(body.displayName ?? existing.displayName),
      altText: String(body.altText ?? existing.altText),
      caption: String(body.caption ?? existing.caption),
      rightsSource: String(body.rightsSource ?? existing.rightsSource),
      rightsStatus: String(body.rightsStatus ?? existing.rightsStatus),
      purpose,
      visibility,
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "UPDATE_MEDIA",
    targetType: "MediaAsset",
    targetId: id,
  });

  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { id } = await context.params;
  const existing = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Media file not found." }, { status: 404 });
  }

  // Block deletion if referenced by published content (Screen 41)
  const [usedProject, usedProduct, usedArticle] = await Promise.all([
    prisma.project.findFirst({
      where: { featuredMediaId: id, status: "PUBLISHED" },
    }),
    prisma.product.findFirst({
      where: {
        OR: [{ coverMediaId: id }, { sampleMediaId: id }],
        status: "PUBLISHED",
      },
    }),
    prisma.article.findFirst({
      where: { featuredMediaId: id, status: "PUBLISHED" },
    }),
  ]);

  if (usedProject || usedProduct || usedArticle) {
    return NextResponse.json(
      {
        error:
          "This file is used by published content. Replace or remove those references before deleting it.",
      },
      { status: 409 }
    );
  }

  await prisma.mediaAsset.delete({ where: { id } });
  await fs
    .unlink(path.join(process.cwd(), "storage", "uploads", existing.storageKey))
    .catch(() => {});

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "DELETE_MEDIA",
    targetType: "MediaAsset",
    targetId: id,
  });

  return NextResponse.json({ ok: true });
}
