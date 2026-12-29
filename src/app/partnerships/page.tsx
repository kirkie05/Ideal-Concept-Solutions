import React from "react";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import {
  HeroReveal,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/RevealBlock";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export const metadata: Metadata = {
  title: "Partnerships",
  description:
    "Ideal Concept Solutions welcomes conversations with professional audio manufacturers, distributors and organisations interested in education and practical demonstrations.",
};

const COLLABORATIONS = [
  {
    num: "01",
    title: "Product Demonstrations",
    body: "Explain equipment features through useful applications and clearly defined demonstrations.",
  },
  {
    num: "02",
    title: "Educational Content",
    body: "Develop practical teaching that connects product capabilities with professional workflows.",
  },
  {
    num: "03",
    title: "Launches & Workshops",
    body: "Create opportunities for engineers and worship teams to encounter, understand and discuss technology.",
  },
  {
    num: "04",
    title: "Sponsored Learning",
    body: "Support workshops, publications and professional development with agreed deliverables.",
  },
  {
    num: "05",
    title: "Product Evaluation & Feedback",
    body: "Discuss structured evaluation, user feedback and clearly disclosed review arrangements.",
  },
];

export default function PartnershipsPage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <SignalHeading as="h1" kicker="[01] COLLABORATE WITH ICS">
            Bring technology, education
            <br />
            and practical experience
            <br />
            <span className="text-[#f59e0b]">together.</span>
          </SignalHeading>

          <HeroReveal delay={0.18}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <p className="lg:col-span-6 text-lg sm:text-xl text-[#f3f5f8] leading-relaxed">
                Ideal Concept Solutions welcomes conversations with professional
                audio manufacturers, distributors and organisations that share an
                interest in better production and stronger technical education.
              </p>
              <p className="lg:col-span-6 text-lg text-[#9aa7ba] leading-relaxed">
                Our work connects equipment with the engineers, musicians and
                institutions using it in real production environments.
              </p>
            </div>
          </HeroReveal>

          <HeroReveal delay={0.28}>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#partnership-enquiry"
                data-cursor="PARTNER"
                className="daw-cta-primary"
              >
                <span>Start a Partnership Conversation</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </a>
              <a
                href="#partnership-enquiry"
                className="daw-cta-secondary"
              >
                <span>Request Our Company Profile</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </HeroReveal>
        </div>
      </section>

      {/* Ways to Collaborate */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container space-y-14">
          <SignalHeading as="h2" kicker="[02] WAYS TO COLLABORATE">
            Structured, practical
            <br />
            brand engagements.
          </SignalHeading>

          <StaggerGroup
            stagger={0.08}
            className="divide-y divide-white/[0.08] border-y border-white/[0.08]"
          >
            {COLLABORATIONS.map((c) => (
              <StaggerItem
                key={c.num}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-1">
                  <span className="inline-flex h-9 w-9 items-center justify-center border border-[#f59e0b]/45 bg-[#f59e0b]/10 font-mono text-xs font-bold text-[#f59e0b]">
                    {c.num}
                  </span>
                </div>
                <div className="lg:col-span-5">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8]">
                    {c.title}
                  </h3>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                    {c.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <div className="pt-4 max-w-3xl space-y-3">
            <p className="mono-kicker text-[#38e8ff]">[OUR APPROACH]</p>
            <p className="text-lg text-[#9aa7ba] leading-relaxed">
              We value practical usefulness, accurate communication and
              relationships that benefit both the brand and the professional
              community. Commercial collaborations are discussed individually,
              with scope, disclosure and expectations agreed in advance.
            </p>
          </div>
        </div>
      </section>

      {/* Screen 24 — Partnership Enquiry Form */}
      <section id="partnership-enquiry" className="ics-section">
        <div className="ics-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <SignalHeading as="h2" kicker="[03] PARTNERSHIP ENQUIRY">
                Let&apos;s explore the opportunity.
              </SignalHeading>
              <p className="text-lg text-[#9aa7ba] leading-relaxed">
                Share your organisation&apos;s interests and the kind of
                collaboration you have in mind. If you would also like our
                approved company profile, mention it in your message.
              </p>
            </div>

            <div className="lg:col-span-7 daw-chassis p-8 sm:p-10">
              <EnquiryForm
                mode="partnership"
                initialCategory="Partnership"
                sourceEntityType="partnership"
                sourceEntityId="partnerships-page"
              />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
