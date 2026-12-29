import React from "react";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth";
import { getSiteSettings } from "@/lib/content";
import { safeJsonParse } from "@/lib/validation";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsClient } from "@/components/admin/SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/admin/sign-in");
  if (staff.role !== "OWNER_ADMIN") redirect("/admin/access-denied");

  const settings = await getSiteSettings();
  const hosts = safeJsonParse<string[]>(settings.approvedSalesHostsJson, [
    "selar.co",
    "selar.com",
  ]);

  return (
    <AdminShell staff={staff}>
      <SettingsClient
        emailConfigured={Boolean(process.env.RESEND_API_KEY?.trim())}
        initialSettings={{
          companyName: settings.companyName,
          descriptor: settings.descriptor,
          address: settings.address,
          founderName: settings.founderName,
          defaultSeoTitle: settings.defaultSeoTitle,
          defaultSeoDescription: settings.defaultSeoDescription,
          publicEmail: settings.publicEmail,
          publicPhonePrimary: settings.publicPhonePrimary,
          publicPhoneSecondary: settings.publicPhoneSecondary,
          whatsappUrl: settings.whatsappUrl,
          enquiryRecipients: settings.enquiryRecipients,
          instagramUrl: settings.instagramUrl,
          youtubeUrl: settings.youtubeUrl,
          facebookUrl: settings.facebookUrl,
          additionalLinkUrl: settings.additionalLinkUrl,
          emailProvider: settings.emailProvider,
          senderDomain: settings.senderDomain,
          senderAddress: settings.senderAddress,
          approvedSalesHosts: hosts.join(", "),
          analyticsEnabled: settings.analyticsEnabled,
          analyticsConsentRequired: settings.analyticsConsentRequired,
        }}
      />
    </AdminShell>
  );
}
