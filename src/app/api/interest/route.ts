import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeEmail, releaseInterestSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { signSubscriberToken } from "@/lib/tokens";
import { enqueueAndAttemptEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`interest:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Please wait a moment before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = releaseInterestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "We could not save your request. Please try again.",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.websiteHoneypot && data.websiteHoneypot.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    let subscriberId: string | null = null;

    // Only create/update a marketing subscriber when the separate opt-in checkbox was explicitly checked (FR-14)
    if (data.marketingOptIn) {
      const normalizedEmail = normalizeEmail(data.email);
      const existing = await prisma.subscriber.findUnique({
        where: { normalizedEmail },
      });

      if (!existing) {
        const sub = await prisma.subscriber.create({
          data: {
            name: data.name,
            email: data.email,
            normalizedEmail,
            status: "PENDING_CONFIRMATION",
            source: `interest:${data.sourceSlug}`,
            consentWording:
              "I would also like to receive educational and promotional emails from Ideal Concept Solutions.",
            consentVersion: "v1.0-2026-12",
          },
        });
        subscriberId = sub.id;

        const token = signSubscriberToken(sub.id, sub.normalizedEmail, "confirm");
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        await enqueueAndAttemptEmail({
          template: "subscriber_confirmation",
          recipientEmail: sub.email,
          subject: "Confirm your learning-list subscription — Ideal Concept Solutions",
          htmlBody: `<p>Confirm your subscription: <a href="${baseUrl}/subscribe/confirm?token=${encodeURIComponent(
            token
          )}">Confirm Subscription</a></p>`,
          textBody: `Confirm your subscription: ${baseUrl}/subscribe/confirm?token=${encodeURIComponent(
            token
          )}`,
          businessEventKey: `interest-sub:${sub.id}`,
        });
      } else {
        subscriberId = existing.id;
      }
    }

    const interest = await prisma.interest.create({
      data: {
        name: data.name,
        email: data.email,
        sourceType: data.sourceType,
        sourceSlug: data.sourceSlug,
        sourceTitle: data.sourceTitle,
        subscriberId,
      },
    });

    return NextResponse.json({ ok: true, id: interest.id }, { status: 201 });
  } catch (err) {
    console.error("Release interest error:", err);
    return NextResponse.json(
      { error: "We could not save your request. Please try again." },
      { status: 500 }
    );
  }
}
