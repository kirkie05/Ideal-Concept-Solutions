import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiStaff } from "@/lib/auth";

export async function GET() {
  const auth = await requireApiStaff(["OWNER_ADMIN", "EDITOR", "OPERATIONS"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const where =
    staff.role === "OWNER_ADMIN"
      ? {}
      : staff.role === "EDITOR"
      ? { actorId: staff.id }
      : { targetType: { in: ["Enquiry", "Subscriber", "EmailJob"] } };

  const events = await prisma.auditEvent.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return NextResponse.json({ ok: true, items: events });
}
