import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { logAudit, requireApiStaff } from "@/lib/auth";
import { validateUploadFile } from "@/lib/validation";

export async function GET() {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR", "OPERATIONS"]);
  if (auth.error) return auth.error;

  const items = await prisma.mediaAsset.findMany({
    include: { uploadedBy: { select: { displayName: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ ok: true, items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Select a file to upload." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = validateUploadFile(file.type, buffer);
    if (!validation.valid) {
      return NextResponse.json(
        {
          error:
            validation.reason ||
            "The file could not be uploaded. Check the format and size, then try again.",
        },
        { status: 400 }
      );
    }

    const purpose = String(formData.get("purpose") || "WEBSITE_IMAGE");
    // Enforce restricted visibility whenever purpose is RESTRICTED_SOURCE (FR-07 & FR-17)
    const visibility =
      purpose === "RESTRICTED_SOURCE"
        ? "RESTRICTED"
        : String(formData.get("visibility") || "PUBLIC");

    const ext =
      file.type === "application/pdf"
        ? ".pdf"
        : file.type === "image/png"
        ? ".png"
        : file.type === "image/webp"
        ? ".webp"
        : ".jpg";

    const storageKey = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
    const uploadDir = path.join(process.cwd(), "storage", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, storageKey), buffer);

    const asset = await prisma.mediaAsset.create({
      data: {
        displayName: String(formData.get("displayName") || file.name).trim(),
        fileName: file.name,
        storageKey,
        mimeType: file.type,
        sizeBytes: buffer.length,
        purpose,
        visibility,
        altText: String(formData.get("altText") || "").trim(),
        caption: String(formData.get("caption") || "").trim(),
        rightsSource: String(formData.get("rightsSource") || "").trim(),
        rightsStatus: String(formData.get("rightsStatus") || "PENDING"),
        uploadedById: staff.id,
      },
    });

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "UPLOAD_MEDIA",
      targetType: "MediaAsset",
      targetId: asset.id,
      metadata: { purpose, visibility, mimeType: asset.mimeType },
    });

    return NextResponse.json({ ok: true, item: asset }, { status: 201 });
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json(
      {
        error:
          "The file could not be uploaded. Check the format and size, then try again.",
      },
      { status: 500 }
    );
  }
}
