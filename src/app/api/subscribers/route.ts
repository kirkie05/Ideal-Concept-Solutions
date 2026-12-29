import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeEmail, subscriberSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { signSubscriberToken } from "@/lib/tokens";
import { enqueueAndAttemptEmail } from "@/lib/email";
import { escapeHtml } from "@/lib/validation";

const CONSENT_WORDING =
  "I would like to receive educational and promotional emails from Ideal Concept Solutions. I can unsubscribe at any time.";
const CONSENT_VERSION = "v1.0-2026-12";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`subscribe:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Please wait a moment before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = subscriberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission." },
        { status: 400 }
      );
    }

    const { name, email, source, websiteHoneypot } = parsed.data;
    if (websiteHoneypot && websiteHoneypot.trim().length > 0) {
      return NextResponse.json({ ok: true, status: "pending_confirmation" });
    }

    const normalizedEmail = normalizeEmail(email);
    const existing = await prisma.subscriber.findUnique({
      where: { normalizedEmail },
    });

    if (existing && existing.status === "ACTIVE") {
      return NextResponse.json({ ok: true, status: "already_active" });
    }

    // If previously unsubscribed or suppressed, explicit new signup creates PENDING_CONFIRMATION (never auto-reactivates!)
    const subscriber = existing
      ? await prisma.subscriber.update({
          where: { id: existing.id },
          data: {
            name: name || existing.name,
            email: email.trim(),
            status: "PENDING_CONFIRMATION",
            source,
            consentWording: CONSENT_WORDING,
            consentVersion: CONSENT_VERSION,
            requestedAt: new Date(),
          },
        })
      : await prisma.subscriber.create({
          data: {
            name,
            email: email.trim(),
            normalizedEmail,
            status: "PENDING_CONFIRMATION",
            source,
            consentWording: CONSENT_WORDING,
            consentVersion: CONSENT_VERSION,
          },
        });

    const confirmToken = signSubscriberToken(
      subscriber.id,
      subscriber.normalizedEmail,
      "confirm"
    );
    const unsubscribeToken = signSubscriberToken(
      subscriber.id,
      subscriber.normalizedEmail,
      "unsubscribe"
    );

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const confirmPath = `/subscribe/confirm?token=${encodeURIComponent(
      confirmToken
    )}`;
    const confirmUrl = `${baseUrl}${confirmPath}`;
    const unsubscribeUrl = `${baseUrl}/unsubscribe?token=${encodeURIComponent(
      unsubscribeToken
    )}`;

    await enqueueAndAttemptEmail({
      template: "subscriber_confirmation",
      recipientEmail: subscriber.email,
      subject: "Confirm your learning-list subscription — Ideal Concept Solutions",
      htmlBody: `<div style="font-family:sans-serif;max-width:560px"><h2>Confirm your subscription.</h2><p>Hi ${escapeHtml(
        subscriber.name || "there"
      )}, please confirm that you would like to receive learning updates from Ideal Concept Solutions:</p><p><a href="${confirmUrl}">Confirm Subscription</a></p><p style="font-size:12px;color:#666">You can unsubscribe at any time: <a href="${unsubscribeUrl}">Unsubscribe</a></p></div>`,
      textBody: `Confirm your Ideal Concept Solutions learning-list subscription: ${confirmUrl}`,
      businessEventKey: `sub-confirm:${subscriber.id}:${subscriber.requestedAt.getTime()}`,
    });

    const isLocalOutbox = !process.env.RESEND_API_KEY?.trim();

    return NextResponse.json(
      {
        ok: true,
        status: "pending_confirmation",
        ...(isLocalOutbox ? { devConfirmationPath: confirmPath } : {}),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Subscriber signup error:", err);
    return NextResponse.json(
      { error: "We could not complete your request. Please try again." },
      { status: 500 }
    );
  }
}
