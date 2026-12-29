import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentStaff, logAudit } from "@/lib/auth";
import { hashToken } from "@/lib/tokens";

export async function POST(req: NextRequest) {
  const staff = await getCurrentStaff({ allowUnverified: true });
  if (!staff) {
    return NextResponse.json(
      { error: "Your session has expired. Sign in again to continue." },
      { status: 401 }
    );
  }

  const { code } = (await req.json()) as { code?: string };
  if (!code || !code.trim()) {
    return NextResponse.json(
      { error: "The code could not be verified. Please try again." },
      { status: 400 }
    );
  }

  const session = await prisma.session.findUnique({
    where: { id: staff.sessionId },
  });

  if (!session || !session.pendingCode || session.pendingCode !== hashToken(code.trim())) {
    await logAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "STAFF_2FA_VERIFY",
      targetType: "Session",
      targetId: staff.sessionId,
      outcome: "FAILURE",
    });
    return NextResponse.json(
      { error: "The code could not be verified. Please try again." },
      { status: 400 }
    );
  }

  await prisma.session.update({
    where: { id: session.id },
    data: { verified: true, pendingCode: null },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "STAFF_2FA_VERIFY",
    targetType: "Session",
    targetId: session.id,
    outcome: "SUCCESS",
  });

  return NextResponse.json({ ok: true });
}
