import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  clearSessionCookie,
  getCurrentStaff,
  logAudit,
} from "@/lib/auth";

export async function POST() {
  const staff = await getCurrentStaff({ allowUnverified: true });
  if (staff) {
    await prisma.session
      .delete({ where: { id: staff.sessionId } })
      .catch(() => {});
    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "STAFF_SIGN_OUT",
      targetType: "StaffUser",
      targetId: staff.id,
      outcome: "SUCCESS",
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
