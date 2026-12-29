import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logAudit, requireApiStaff } from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";
import { enqueueAndAttemptEmail } from "@/lib/email";

export async function GET() {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;

  const settings = await getSiteSettings();
  return NextResponse.json({
    ok: true,
    settings,
    emailConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const body = (await req.json()) as Record<string, unknown>;

  let approvedHostsJson: string | undefined;
  if (typeof body.approvedSalesHosts === "string") {
    const hosts = body.approvedSalesHosts
      .split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    approvedHostsJson = JSON.stringify(hosts.length ? hosts : ["selar.co", "selar.com"]);
  }

  const updated = await prisma.siteSettings.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      companyName: String(body.companyName || "Ideal Concept Solutions"),
    },
    update: {
      ...(body.companyName !== undefined && { companyName: String(body.companyName) }),
      ...(body.descriptor !== undefined && { descriptor: String(body.descriptor) }),
      ...(body.address !== undefined && { address: String(body.address) }),
      ...(body.founderName !== undefined && { founderName: String(body.founderName) }),
      ...(body.defaultSeoTitle !== undefined && { defaultSeoTitle: String(body.defaultSeoTitle) }),
      ...(body.defaultSeoDescription !== undefined && { defaultSeoDescription: String(body.defaultSeoDescription) }),
      ...(body.publicEmail !== undefined && { publicEmail: String(body.publicEmail) }),
      ...(body.publicPhonePrimary !== undefined && { publicPhonePrimary: String(body.publicPhonePrimary) }),
      ...(body.publicPhoneSecondary !== undefined && { publicPhoneSecondary: String(body.publicPhoneSecondary) }),
      ...(body.whatsappUrl !== undefined && { whatsappUrl: String(body.whatsappUrl) }),
      ...(body.enquiryRecipients !== undefined && { enquiryRecipients: String(body.enquiryRecipients) }),
      ...(body.instagramUrl !== undefined && { instagramUrl: String(body.instagramUrl) }),
      ...(body.youtubeUrl !== undefined && { youtubeUrl: String(body.youtubeUrl) }),
      ...(body.facebookUrl !== undefined && { facebookUrl: String(body.facebookUrl) }),
      ...(body.additionalLinkUrl !== undefined && { additionalLinkUrl: String(body.additionalLinkUrl) }),
      ...(body.emailProvider !== undefined && { emailProvider: String(body.emailProvider) }),
      ...(body.senderDomain !== undefined && { senderDomain: String(body.senderDomain) }),
      ...(body.senderAddress !== undefined && { senderAddress: String(body.senderAddress) }),
      ...(approvedHostsJson && { approvedSalesHostsJson: approvedHostsJson }),
      ...(body.analyticsEnabled !== undefined && { analyticsEnabled: Boolean(body.analyticsEnabled) }),
      ...(body.analyticsConsentRequired !== undefined && { analyticsConsentRequired: Boolean(body.analyticsConsentRequired) }),
    },
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "UPDATE_SITE_SETTINGS",
    targetType: "SiteSettings",
    targetId: "default",
  });

  return NextResponse.json({ ok: true, settings: updated, message: "Settings saved." });
}

export async function POST() {
  const auth = await requireApiStaff(["OWNER_ADMIN"]);
  if (auth.error) return auth.error;
  const staff = auth.staff;

  const settings = await getSiteSettings();
  const job = await enqueueAndAttemptEmail({
    template: "admin_test_notification",
    recipientEmail: settings.enquiryRecipients || settings.publicEmail,
    subject: "ICS Test Notification",
    htmlBody: "<p>This is a controlled test notification from Ideal Concept Solutions Admin Settings.</p>",
    textBody: "This is a controlled test notification from Ideal Concept Solutions Admin Settings.",
    businessEventKey: `test-notif:${Date.now()}`,
  });

  await logAudit({
    actorId: staff.id,
    actorEmail: staff.email,
    action: "SEND_TEST_NOTIFICATION",
    targetType: "EmailJob",
    targetId: job?.id || "",
  });

  return NextResponse.json({
    ok: true,
    job,
    message: "Test notification queued in Email Delivery.",
  });
}
