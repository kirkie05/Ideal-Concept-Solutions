import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { enquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  buildEnquiryAckEmailHtml,
  buildEnquiryStaffEmailHtml,
  enqueueAndAttemptEmail,
} from "@/lib/email";
import { getSiteSettings } from "@/lib/content";

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`enquiry:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error:
            "You have made several requests in a short time. Please wait a moment before trying again.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        {
          error: "Please review the highlighted fields and try again.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Silent honeypot trap for bots
    if (data.websiteHoneypot && data.websiteHoneypot.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "accepted" }, { status: 200 });
    }

    // Idempotent deduplication by client submission identifier (FR-12)
    if (data.dedupKey) {
      const existing = await prisma.enquiry.findUnique({
        where: { dedupKey: data.dedupKey },
      });
      if (existing) {
        return NextResponse.json(
          { ok: true, id: existing.id, deduplicated: true },
          { status: 200 }
        );
      }
    }

    // Persist enquiry FIRST so email failures never lose submissions (FR-12 & FR-13)
    const created = await prisma.enquiry.create({
      data: {
        dedupKey: data.dedupKey || null,
        name: data.name,
        organisation: data.organisation,
        email: data.email,
        phone: data.phone,
        category: data.category,
        collaborationType: data.collaborationType,
        location: data.location,
        proposedTiming: data.proposedTiming,
        indicativeBudget: data.indicativeBudget,
        message: data.message,
        sourceEntityType: data.sourceEntityType,
        sourceEntityId: data.sourceEntityId,
        status: "NEW",
      },
    });

    const settings = await getSiteSettings();
    const staffRecipient =
      process.env.ENQUIRY_NOTIFY_EMAIL ||
      settings.enquiryRecipients ||
      settings.publicEmail;

    // Queue & attempt durable outbox notification jobs (isolated from enquiry acceptance)
    await Promise.allSettled([
      enqueueAndAttemptEmail({
        template: "enquiry_staff_alert",
        recipientEmail: staffRecipient,
        subject: `[ICS Enquiry] ${created.category} — ${created.name}`,
        htmlBody: buildEnquiryStaffEmailHtml(created),
        textBody: `New ${created.category} enquiry from ${created.name} (${created.email}): ${created.message}`,
        businessEventKey: `enquiry-staff:${created.id}`,
        relatedEnquiryId: created.id,
      }),
      enqueueAndAttemptEmail({
        template: "enquiry_receipt_ack",
        recipientEmail: created.email,
        subject: "We have received your enquiry — Ideal Concept Solutions",
        htmlBody: buildEnquiryAckEmailHtml(created.name, created.category),
        textBody: `Thank you ${created.name}. We have saved your ${created.category} enquiry for the Ideal Concept Solutions team to review.`,
        businessEventKey: `enquiry-ack:${created.id}`,
        relatedEnquiryId: created.id,
      }),
    ]);

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    console.error("Enquiry submission error:", err);
    return NextResponse.json(
      {
        error:
          "Your enquiry could not be sent. Please try again. Your entered details are still available below.",
      },
      { status: 500 }
    );
  }
}
