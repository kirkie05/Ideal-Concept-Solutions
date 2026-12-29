"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";

interface SettingsData {
  companyName: string;
  descriptor: string;
  address: string;
  founderName: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  publicEmail: string;
  publicPhonePrimary: string;
  publicPhoneSecondary: string;
  whatsappUrl: string;
  enquiryRecipients: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  additionalLinkUrl: string;
  emailProvider: string;
  senderDomain: string;
  senderAddress: string;
  approvedSalesHosts: string;
  analyticsEnabled: boolean;
  analyticsConsentRequired: boolean;
}

export function SettingsClient({
  initialSettings,
  emailConfigured,
}: {
  initialSettings: SettingsData;
  emailConfigured: boolean;
}) {
  const [tab, setTab] = useState<
    "company" | "contact" | "social" | "integrations" | "analytics"
  >("company");
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const setField = (k: keyof SettingsData, v: string | boolean) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setFeedback({
        type: "err",
        msg:
          data.error ||
          "Settings could not be saved. Review the highlighted fields and try again.",
      });
      return;
    }
    setFeedback({ type: "ok", msg: "Settings saved." });
  }

  async function handleTestNotification() {
    setFeedback(null);
    const res = await fetch("/api/admin/settings", { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", msg: data.error || "Could not send test." });
      return;
    }
    setFeedback({
      type: "ok",
      msg: data.message || "Test notification queued in Email Delivery.",
    });
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.08] pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-kicker text-[#38e8ff]">OWNER CONFIGURATION</p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Settings
          </h1>
          <p className="text-sm text-[#9aa7ba] mt-1">
            Manage approved business details and website configuration.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTestNotification}
          className="daw-cta-secondary text-xs py-2.5"
        >
          <Send className="h-3.5 w-3.5 text-[#38e8ff]" />
          <span>Send Test Notification</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 border p-4 text-sm ${
            feedback.type === "ok"
              ? "border-[#38e8ff]/50 bg-[#38e8ff]/10"
              : "border-[#ff3b9a]/50 bg-[#ff3b9a]/10"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 text-[#38e8ff]" />
          ) : (
            <AlertCircle className="h-4 w-4 text-[#ff3b9a]" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        {(
          [
            ["company", "Company"],
            ["contact", "Contact"],
            ["social", "Social Links"],
            ["integrations", "Integrations"],
            ["analytics", "Analytics"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 font-mono text-xs uppercase border ${
              tab === key
                ? "border-[#38e8ff] bg-[#38e8ff]/10 text-[#38e8ff]"
                : "border-transparent text-[#9aa7ba]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="daw-chassis p-6 sm:p-8 space-y-6">
        {tab === "company" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setField("companyName", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Descriptor
              </label>
              <input
                type="text"
                value={form.descriptor}
                onChange={(e) => setField("descriptor", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Founder Name
              </label>
              <input
                type="text"
                value={form.founderName}
                onChange={(e) => setField("founderName", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Default Search Title
              </label>
              <input
                type="text"
                value={form.defaultSeoTitle}
                onChange={(e) => setField("defaultSeoTitle", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Public Email
              </label>
              <input
                type="email"
                value={form.publicEmail}
                onChange={(e) => setField("publicEmail", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Internal Enquiry Recipients
              </label>
              <input
                type="text"
                value={form.enquiryRecipients}
                onChange={(e) => setField("enquiryRecipients", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Public Telephone (Primary)
              </label>
              <input
                type="text"
                value={form.publicPhonePrimary}
                onChange={(e) => setField("publicPhonePrimary", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                WhatsApp Destination
              </label>
              <input
                type="url"
                value={form.whatsappUrl}
                onChange={(e) => setField("whatsappUrl", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
          </div>
        )}

        {tab === "social" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Instagram URL
              </label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setField("instagramUrl", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                YouTube URL
              </label>
              <input
                type="url"
                value={form.youtubeUrl}
                onChange={(e) => setField("youtubeUrl", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
            <div>
              <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                Facebook URL
              </label>
              <input
                type="url"
                value={form.facebookUrl}
                onChange={(e) => setField("facebookUrl", e.target.value)}
                className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
              />
            </div>
          </div>
        )}

        {tab === "integrations" && (
          <div className="space-y-6">
            <div className="border border-white/10 bg-[#0a0d13] p-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-medium text-[#f3f5f8]">
                  Email Provider: {form.emailProvider}
                </p>
                <p className="text-xs text-[#6c7a8e] mt-0.5">
                  Credentials are configured securely outside public content.
                  Saved secret values are not displayed here.
                </p>
              </div>
              <span
                className={`border px-2.5 py-1 font-mono text-[10px] ${
                  emailConfigured
                    ? "border-[#38e8ff]/50 text-[#38e8ff]"
                    : "border-[#f59e0b]/50 text-[#f59e0b]"
                }`}
              >
                {emailConfigured ? "CONNECTED" : "NOT CONFIGURED (LOCAL OUTBOX)"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Sender Domain
                </label>
                <input
                  type="text"
                  value={form.senderDomain}
                  onChange={(e) => setField("senderDomain", e.target.value)}
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 text-sm text-[#f3f5f8]"
                />
              </div>
              <div>
                <label className="mono-kicker text-[11px] text-[#9aa7ba] block mb-2">
                  Approved Sales Provider Hosts (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.approvedSalesHosts}
                  onChange={(e) =>
                    setField("approvedSalesHosts", e.target.value)
                  }
                  className="w-full bg-[#0a0d13] border border-white/15 px-3.5 py-2.5 font-mono text-xs text-[#f3f5f8]"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "analytics" && (
          <div className="space-y-4">
            <label className="flex items-center gap-3 text-sm text-[#f3f5f8]">
              <input
                type="checkbox"
                checked={form.analyticsEnabled}
                onChange={(e) => setField("analyticsEnabled", e.target.checked)}
                className="h-4 w-4 accent-[#38e8ff]"
              />
              <span>Enable privacy-aware aggregate event tracking</span>
            </label>
            <label className="flex items-center gap-3 text-sm text-[#f3f5f8]">
              <input
                type="checkbox"
                checked={form.analyticsConsentRequired}
                onChange={(e) =>
                  setField("analyticsConsentRequired", e.target.checked)
                }
                className="h-4 w-4 accent-[#38e8ff]"
              />
              <span>Require explicit consent for non-essential analytics</span>
            </label>
          </div>
        )}

        <div className="pt-4 border-t border-white/[0.08]">
          <button
            type="submit"
            disabled={saving}
            className="daw-cta-primary text-xs py-2.5"
          >
            {saving ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
