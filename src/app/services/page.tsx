import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import {
  HeroReveal,
  RevealBlock,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/RevealBlock";
import { getPublishedServices } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "System design & integration, live sound & recording, mixing & mastering, consultancy & optimisation, and training & team development.",
};

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Tell us about the assignment.",
    body: "Share the purpose, location, timing and current situation.",
  },
  {
    num: "02",
    title: "Define the requirements.",
    body: "Discuss what the project needs and whether a technical assessment is appropriate.",
  },
  {
    num: "03",
    title: "Agree the scope.",
    body: "Confirm deliverables, responsibilities, fees and timelines.",
  },
  {
    num: "04",
    title: "Prepare and deliver.",
    body: "Work to the agreed production or implementation plan.",
  },
];

export default async function ServicesPage() {
  const services = await getPublishedServices();

  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <SignalHeading as="h1" kicker="[01] PROFESSIONAL SERVICES">
            The right thinking
            <br />
            behind your sound.
          </SignalHeading>
          <HeroReveal delay={0.18}>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Whether you are planning a facility, preparing an event, developing
              a team or finishing a recording, we help you identify what is needed
              and build a practical route forward.
            </p>
          </HeroReveal>
        </div>
      </section>

      {/* Five Generous Ruled Service Rows */}
      <section className="ics-section bg-[#070a0f]/80">
        <div className="ics-container">
          <StaggerGroup
            stagger={0.08}
            className="divide-y divide-white/[0.08] border-y border-white/[0.08]"
          >
            {services.map((svc, idx) => (
              <StaggerItem key={svc.id}>
                <article className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-1">
                    <span className="inline-flex h-10 w-10 items-center justify-center border border-[#38e8ff]/40 bg-[#38e8ff]/10 font-mono text-sm font-bold text-[#38e8ff]">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <p className="mono-kicker text-[11px] text-[#6c7a8e]">
                      {svc.kicker}
                    </p>
                    <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.03em] text-[#f3f5f8]">
                      <Link
                        href={`/services/${svc.slug}`}
                        data-cursor="EXPLORE"
                        className="hover:text-[#38e8ff] transition-colors"
                      >
                        {svc.title}
                      </Link>
                    </h2>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {svc.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-white/10 bg-[#0d1118] px-3 py-1 font-mono text-[11px] text-[#9aa7ba]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-6 space-y-6">
                    <p className="text-lg text-[#9aa7ba] leading-relaxed max-w-xl">
                      {svc.shortSummary}
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <Link
                        href={`/services/${svc.slug}`}
                        data-cursor="VIEW"
                        className="daw-cta-secondary"
                      >
                        <span>Explore This Service</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/contact?category=${encodeURIComponent(
                          svc.enquiryCategory
                        )}&source=services:${svc.slug}`}
                        data-cursor="ENQUIRE"
                        className="daw-cta-primary"
                      >
                        <span>{svc.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                      </Link>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Process Section */}
      <section className="ics-section">
        <div className="ics-container space-y-16">
          <SignalHeading as="h2" kicker="[02] HOW WE WORK">
            A clear starting point.
          </SignalHeading>

          <StaggerGroup
            stagger={0.09}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/[0.08] pt-12"
          >
            {PROCESS_STEPS.map((step) => (
              <StaggerItem key={step.num} className="space-y-4">
                <span className="mono-kicker text-[#38e8ff]">{step.num} /</span>
                <h3 className="font-display font-bold text-2xl text-[#f3f5f8] leading-snug">
                  {step.title}
                </h3>
                <p className="text-base text-[#9aa7ba] leading-relaxed">
                  {step.body}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <RevealBlock className="pt-4">
            <Link
              href="/contact"
              data-cursor="ENQUIRE"
              className="daw-cta-primary"
            >
              <span>Discuss Your Project</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
          </RevealBlock>
        </div>
      </section>
    </PublicShell>
  );
}
