import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/tokens";
import {
  createStaffSession,
  logAudit,
  setSessionCookie,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeEmail } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`login:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please wait a moment." },
        { status: 429 }
      );
    }

    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { error: "We could not sign you in. Check your details and try again." },
        { status: 400 }
      );
    }

    const normalized = normalizeEmail(email);
    const user = await prisma.staffUser.findUnique({
      where: { email: normalized },
    });

    if (!user || !user.enabled || !verifyPassword(password, user.passwordHash)) {
      await logAudit({
        actorEmail: normalized,
        action: "STAFF_SIGN_IN",
        targetType: "StaffUser",
        outcome: "FAILURE",
      });
      return NextResponse.json(
        { error: "We could not sign you in. Check your details and try again." },
        { status: 401 }
      );
    }

    const { rawToken, pendingCode, expiresAt } = await createStaffSession(
      user.id,
      user.twoFactorEnabled
    );
    await setSessionCookie(rawToken, expiresAt);

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: "STAFF_SIGN_IN",
      targetType: "StaffUser",
      targetId: user.id,
      outcome: "SUCCESS",
    });

    return NextResponse.json({
      ok: true,
      requiresVerification: user.twoFactorEnabled,
      ...(pendingCode && !process.env.RESEND_API_KEY
        ? { devVerificationCode: pendingCode }
        : {}),
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "We could not sign you in. Check your details and try again." },
      { status: 500 }
    );
  }
}
