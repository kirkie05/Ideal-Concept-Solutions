import { prisma } from "./db";
import { escapeHtml } from "./validation";

export interface QueueEmailParams {
  template: string;
  recipientEmail: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  businessEventKey: string;
  relatedEnquiryId?: string;
}

async function sendViaProvider(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ ok: boolean; error?: string }> {
  // Allow automated tests to simulate provider outages deterministically
  if (process.env.SIMULATE_EMAIL_FAILURE === "1") {
    return { ok: false, error: "Simulated email transport failure" };
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.EMAIL_FROM?.trim() ||
    "Ideal Concept Solutions <no-reply@idealconceptsolutions.com>";

  if (!resendKey) {
    // Local durable outbox mode: safely recorded without external credentials
    return { ok: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!res.ok) {
      return {
        ok: false,
        error: `Email provider responded with status ${res.status}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error sending email",
    };
  }
}

export async function enqueueAndAttemptEmail(params: QueueEmailParams) {
  const existing = await prisma.emailJob.findUnique({
    where: { businessEventKey: params.businessEventKey },
  });
  if (existing) {
    return existing;
  }

  const safePayload = JSON.stringify({
    textPreview: params.textBody.slice(0, 500),
    htmlBody: params.htmlBody,
    textBody: params.textBody,
  });

  const job = await prisma.emailJob.create({
    data: {
      template: params.template,
      recipientEmail: params.recipientEmail,
      subject: params.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
      payloadJson: safePayload,
      businessEventKey: params.businessEventKey,
      relatedEnquiryId: params.relatedEnquiryId ?? null,
      status: "PENDING",
    },
  });

  return attemptEmailJob(job.id);
}

export async function attemptEmailJob(jobId: string) {
  const job = await prisma.emailJob.findUnique({ where: { id: jobId } });
  if (!job) return null;
  if (job.status === "SENT") return job;

  let parsed = { htmlBody: "", textBody: "" };
  try {
    parsed = JSON.parse(job.payloadJson);
  } catch {
    parsed = { htmlBody: "<p>ICS Notification</p>", textBody: "ICS Notification" };
  }

  const nextAttemptNumber = job.attempts + 1;
  const result = await sendViaProvider({
    to: job.recipientEmail,
    subject: job.subject,
    html: parsed.htmlBody,
    text: parsed.textBody,
  });

  if (result.ok) {
    return prisma.emailJob.update({
      where: { id: job.id },
      data: {
        status: "SENT",
        attempts: nextAttemptNumber,
        lastAttemptAt: new Date(),
        sentAt: new Date(),
        lastError: "",
        nextRetryAt: null,
      },
    });
  }

  const exhausted = nextAttemptNumber >= job.maxAttempts;
  const backoffMs = Math.pow(2, nextAttemptNumber) * 60_000;
  return prisma.emailJob.update({
    where: { id: job.id },
    data: {
      status: exhausted ? "RETRY_EXHAUSTED" : "FAILED",
      attempts: nextAttemptNumber,
      lastAttemptAt: new Date(),
      nextRetryAt: exhausted ? null : new Date(Date.now() + backoffMs),
      lastError: (result.error || "Delivery failed").slice(0, 300),
    },
  });
}

export function buildEnquiryStaffEmailHtml(enquiry: {
  id: string;
  name: string;
  organisation: string;
  category: string;
  location: string;
  proposedTiming: string;
  message: string;
}) {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#111">
      <h2 style="margin:0 0 12px">New ICS Enquiry — ${escapeHtml(enquiry.category)}</h2>
      <p><strong>From:</strong> ${escapeHtml(enquiry.name)}${
        enquiry.organisation ? ` (${escapeHtml(enquiry.organisation)})` : ""
      }</p>
      ${enquiry.location ? `<p><strong>Location:</strong> ${escapeHtml(enquiry.location)}</p>` : ""}
      ${enquiry.proposedTiming ? `<p><strong>Timing:</strong> ${escapeHtml(enquiry.proposedTiming)}</p>` : ""}
      <p><strong>Message:</strong></p>
      <blockquote style="border-left:3px solid #0ea5e9;padding-left:12px;color:#333">${escapeHtml(enquiry.message)}</blockquote>
      <p style="font-size:12px;color:#666">Record ID: ${escapeHtml(enquiry.id)} · Open the ICS Admin Enquiry Inbox to respond.</p>
    </div>
  `;
}

export function buildEnquiryAckEmailHtml(name: string, category: string) {
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#111">
      <h2>Thank you, ${escapeHtml(name)}.</h2>
      <p>We have received your <strong>${escapeHtml(category)}</strong> enquiry at Ideal Concept Solutions and saved it for our team to review.</p>
      <p style="font-size:13px;color:#555">Ideal Concept Solutions · 8 Atunwa Street, off Unity Road, Ikeja, Lagos, Nigeria</p>
    </div>
  `;
}
