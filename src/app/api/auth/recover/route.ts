import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeEmail } from "@/lib/validation";
import { enqueueAndAttemptEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`recover:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Please wait a moment before trying again." },
      { status: 429 }
    );
  }

  const { email } = (await req.json()) as { email?: string };
  if (email && email.includes("@")) {
    const normalized = normalizeEmail(email);
    const user = await prisma.staffUser.findUnique({
      where: { email: normalized },
    });
    if (user && user.enabled) {
      await enqueueAndAttemptEmail({
        template: "staff_recovery",
        recipientEmail: user.email,
        subject: "Staff access recovery instructions — Ideal Concept Solutions",
        htmlBody:
          "<p>A recovery request was received for your ICS workspace account. Contact the account owner or use your configured provider recovery flow to reset access.</p>",
        textBody:
          "A recovery request was received for your ICS workspace account.",
        businessEventKey: `staff-recover:${user.id}:${Math.floor(Date.now() / 60000)}`,
      });
    }
  }

  // Always return non-enumerating acceptance message (Screen 33)
  return NextResponse.json({
    ok: true,
    message:
      "If an eligible account exists, recovery instructions will be sent.",
  });
}
