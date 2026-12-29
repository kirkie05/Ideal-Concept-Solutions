import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canExportData, logAudit, requireApiStaff } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const format = req.nextUrl.searchParams.get("format");
  const status = req.nextUrl.searchParams.get("status") || "";

  const items = await prisma.subscriber.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
  });

  if (format === "csv") {
    if (!canExportData(staff.role)) {
      return NextResponse.json(
        { error: "Export is restricted to Owner/Admin." },
        { status: 403 }
      );
    }

    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const header = [
      "Name",
      "Email",
      "Status",
      "Source",
      "Consent Version",
      "Requested On",
      "Confirmed On",
      "Unsubscribed On",
    ].join(",");
    const lines = items.map((s) =>
      [
        s.name,
        s.email,
        s.status,
        s.source,
        s.consentVersion,
        s.requestedAt.toISOString(),
        s.confirmedAt ? s.confirmedAt.toISOString() : "",
        s.unsubscribedAt ? s.unsubscribedAt.toISOString() : "",
      ]
        .map(esc)
        .join(",")
    );

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "EXPORT_SUBSCRIBERS",
      targetType: "Subscriber",
      metadata: { count: items.length },
    });

    return new NextResponse([header, ...lines].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ics-subscribers.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, items });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const { id, action } = (await req.json()) as { id?: string; action?: string };
  if (!id || action !== "unsubscribe") {
    return NextResponse.json(
      { error: "Only unsubscribe/suppression updates are permitted here." },
      { status: 400 }
    );
  }

  // Never allow staff to reactivate unsubscribed/suppressed contacts (Screen 44 & FR-14)
  const updated = await prisma.subscriber.update({
    where: { id },
    data: {
      status: "UNSUBSCRIBED",
      unsubscribedAt: new Date(),
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "STAFF_UNSUBSCRIBE",
    targetType: "Subscriber",
    targetId: id,
  });

  return NextResponse.json({ ok: true, subscriber: updated });
}
