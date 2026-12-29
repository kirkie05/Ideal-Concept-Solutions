import React from "react";
import type { Metadata } from "next";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getSiteSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Share a little about your project, training needs or partnership idea with Ideal Concept Solutions in Lagos, Nigeria.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; source?: string }>;
}) {
  const [params, settings] = await Promise.all([
    searchParams,
    getSiteSettings(),
  ]);

  const initialCategory = params.category || "";
  const sourceParam = params.source || "";
  const [sourceEntityType = "contact", sourceEntityId = ""] =
    sourceParam.includes(":")
      ? [sourceParam.split(":")[0], sourceParam.split(":").slice(1).join(":")]
      : ["contact", sourceParam];

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-16">
          <div className="space-y-6 max-w-4xl">
            <SignalHeading as="h1" kicker="[01] START A CONVERSATION">
              Let&apos;s make it
              <br />
              <span className="text-[#38e8ff]">sound right.</span>
            </SignalHeading>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Share a little about your project, training needs or partnership
              idea. Include the details that will help us understand the
              assignment and prepare for a useful conversation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left: Main Contextual Enquiry Form (Screens 27 & 28) */}
            <div className="lg:col-span-8 daw-chassis p-8 sm:p-10">
              <EnquiryForm
                mode="contact"
                initialCategory={initialCategory}
                sourceEntityType={sourceEntityType}
                sourceEntityId={sourceEntityId}
              />
            </div>

            {/* Right: Direct Contact Details */}
            <aside className="lg:col-span-4 space-y-8">
              <div className="daw-chassis p-8 space-y-6">
                <p className="mono-kicker text-[#38e8ff]">[DIRECT CONTACT]</p>

                <div className="space-y-1">
                  <p className="font-display font-bold text-xl text-[#f3f5f8]">
                    {settings.companyName}
                  </p>
                  <p className="text-sm text-[#9aa7ba] leading-relaxed">
                    {settings.address}
                  </p>
                </div>

                <div className="space-y-1.5 border-t border-white/[0.08] pt-5">
                  <p className="mono-kicker text-[10px] text-[#6c7a8e]">
                    TELEPHONE / WHATSAPP
                  </p>
                  <p className="text-sm text-[#f3f5f8]">
                    {settings.publicPhonePrimary}
                  </p>
                  {settings.publicPhoneSecondary && (
                    <p className="text-sm text-[#f3f5f8]">
                      {settings.publicPhoneSecondary}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-white/[0.08] pt-5">
                  <p className="mono-kicker text-[10px] text-[#6c7a8e]">EMAIL</p>
                  <a
                    href={`mailto:${settings.publicEmail}`}
                    className="inline-block bg-[#38e8ff] px-2.5 py-1 font-mono text-xs font-bold text-[#05070a] break-all"
                  >
                    {settings.publicEmail}
                  </a>
                </div>

                <div className="space-y-1.5 border-t border-white/[0.08] pt-5">
                  <p className="mono-kicker text-[10px] text-[#6c7a8e]">
                    INSTAGRAM
                  </p>
                  <a
                    href={
                      settings.instagramUrl ||
                      "https://instagram.com/idealconceptsolutions"
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-[#f3f5f8] hover:text-[#38e8ff] transition-colors"
                  >
                    @idealconceptsolutions
                  </a>
                </div>

                <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-5">
                  <a
                    href={`mailto:${settings.publicEmail}`}
                    className="daw-cta-secondary w-full justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-[#38e8ff]" />
                      Email Us
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`tel:${settings.publicPhonePrimary.replace(/\s+/g, "")}`}
                    className="daw-cta-secondary w-full justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-[#38e8ff]" />
                      Call Us
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={settings.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="daw-cta-secondary w-full justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <MessageCircle className="h-3.5 w-3.5 text-[#38e8ff]" />
                      Open WhatsApp
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
