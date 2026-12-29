import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canExportData, logAudit, requireApiStaff } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN", "OPERATIONS"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const format = req.nextUrl.searchParams.get("format");
  const status = req.nextUrl.searchParams.get("status") || "";
  const category = req.nextUrl.searchParams.get("category") || "";
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";

  const rows = await prisma.enquiry.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
    },
    include: {
      assignedTo: { select: { id: true, displayName: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const filtered = q
    ? rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.organisation.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.message.toLowerCase().includes(q)
      )
    : rows;

  if (format === "csv") {
    if (!canExportData(staff.role)) {
      await logAudit({
        actorId: staff.id,
        actorEmail: staff.email,
        action: "EXPORT_ENQUIRIES_DENIED",
        targetType: "Enquiry",
        outcome: "DENIED",
      });
      return NextResponse.json(
        { error: "Export is restricted to Owner/Admin." },
        { status: 403 }
      );
    }

    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const header = [
      "ID",
      "Name",
      "Organisation",
      "Email",
      "Category",
      "Status",
      "Assigned To",
      "Received",
    ].join(",");
    const lines = filtered.map((r) =>
      [
        r.id,
        r.name,
        r.organisation,
        r.email,
        r.category,
        r.status,
        r.assignedTo?.displayName || "",
        r.createdAt.toISOString(),
      ]
        .map(esc)
        .join(",")
    );

    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "EXPORT_ENQUIRIES",
      targetType: "Enquiry",
      metadata: { count: filtered.length },
    });

    return new NextResponse([header, ...lines].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ics-enquiries.csv"',
      },
    });
  }

  return NextResponse.json({ ok: true, items: filtered });
}
