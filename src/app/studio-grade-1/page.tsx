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
import { StudioGradeProcessor } from "@/components/console/StudioGradeProcessor";

export const metadata: Metadata = {
  title: "Studio Grade 1",
  description:
    "StudioGrade1 is the signature live sound philosophy developed by Ideal Concept Solutions: studio-quality thinking in real-time production.",
};

const SEVEN_PILLARS = [
  {
    num: "01",
    title: "Studio quality in real time",
    body: "Pursuing the detail and balance of a carefully produced recording during live performance.",
    accent: "#ff3b9a",
  },
  {
    num: "02",
    title: "Audience engagement",
    body: "Bringing musical texture, harmony and expression into focus.",
    accent: "#38e8ff",
  },
  {
    num: "03",
    title: "Consistency across venues",
    body: "Working towards dependable results through system design, calibration and preparation.",
    accent: "#38e8ff",
  },
  {
    num: "04",
    title: "Reduced listener fatigue",
    body: "Managing frequency balance and dynamics for a more comfortable listening experience.",
    accent: "#ff3b9a",
  },
  {
    num: "05",
    title: "A recognisable production standard",
    body: "Helping artists and organisations establish a consistent approach to sound.",
    accent: "#8b5cf6",
  },
  {
    num: "06",
    title: "Better preparation for post-production",
    body: "Capturing stronger source material that can reduce avoidable corrective work later.",
    accent: "#38e8ff",
  },
  {
    num: "07",
    title: "Adaptable technology integration",
    body: "Using digital tools and workflows purposefully as production needs evolve.",
    accent: "#f59e0b",
  },
];

export default function StudioGradeOnePage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <SignalHeading as="h1" kicker="[01] OUR SIGNATURE APPROACH">
            Studio-quality thinking.
            <br />
            <span className="text-[#38e8ff]">Real-time production.</span>
          </SignalHeading>

          <HeroReveal delay={0.18}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
              <p className="lg:col-span-6 text-lg sm:text-xl text-[#f3f5f8] leading-relaxed">
                StudioGrade1 is the signature live sound philosophy developed by
                Ideal Concept Solutions. It applies studio-minded precision to
                live production while respecting the immediacy and dynamics of
                performance.
              </p>
              <p className="lg:col-span-6 text-lg text-[#9aa7ba] leading-relaxed">
                We listen for clarity, depth, warmth and musical balance. We
                prepare the system carefully, interpret the music intentionally
                and make technical decisions that serve the moment.
              </p>
            </div>
          </HeroReveal>

          <HeroReveal delay={0.28}>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/training"
                data-cursor="TRAIN"
                className="daw-cta-primary"
              >
                <span>Explore Training</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link
                href="/contact?category=Live+Production&source=studio-grade-1"
                data-cursor="ENQUIRE"
                className="daw-cta-secondary"
              >
                <span>Discuss Your Project</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </HeroReveal>
        </div>
      </section>

      {/* Interactive DAW Processor Section */}
      <section className="ics-section bg-[#070a0f]">
        <div className="ics-container space-y-8">
          <RevealBlock>
            <StudioGradeProcessor />
          </RevealBlock>
        </div>
      </section>

      {/* Seven Pillars (Spacious Ruled Rows) */}
      <section className="ics-section">
        <div className="ics-container space-y-16">
          <SignalHeading as="h2" kicker="[02] SEVEN PILLARS">
            Seven pillars of
            <br />
            the approach.
          </SignalHeading>

          <StaggerGroup
            stagger={0.07}
            className="divide-y divide-white/[0.08] border-y border-white/[0.08]"
          >
            {SEVEN_PILLARS.map((pillar) => (
              <StaggerItem
                key={pillar.num}
                className="py-9 lg:py-11 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:bg-white/[0.015] -mx-4 px-4 transition-colors"
              >
                <div className="lg:col-span-1">
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center border font-mono text-xs font-bold"
                    style={{
                      borderColor: `${pillar.accent}66`,
                      backgroundColor: `${pillar.accent}14`,
                      color: pillar.accent,
                    }}
                  >
                    {pillar.num}
                  </span>
                </div>
                <div className="lg:col-span-5">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8]">
                    {pillar.title}
                  </h3>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Educational Bridge CTA */}
      <section className="ics-section bg-[#080b10]">
        <RevealBlock className="ics-container max-w-4xl space-y-6">
          <SignalHeading as="h2" kicker="[03] EDUCATION">
            Learn the thinking behind the method.
          </SignalHeading>
          <p className="text-lg text-[#9aa7ba] leading-relaxed max-w-2xl">
            Studio Grade 1 also connects our educational work: technical
            publications, practical training and the Professional Audio
            Engineering Masterclass.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/training" className="daw-cta-primary">
              <span>Explore Training</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
            <Link href="/store" className="daw-cta-secondary">
              <span>Read the Publications</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </RevealBlock>
      </section>
    </PublicShell>
  );
}
