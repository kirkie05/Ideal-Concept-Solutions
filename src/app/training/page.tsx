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
import { getPublishedProgrammes } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Training",
  description:
    "Our training connects audio science, practical engineering and musical interpretation for emerging engineers, practising engineers and church production teams.",
};

const PATHS = [
  {
    num: "01",
    title: "Emerging Engineers",
    body: "Build foundational knowledge and practical confidence in sound production.",
  },
  {
    num: "02",
    title: "Practising Engineers",
    body: "Deepen your technical understanding, musical interpretation and approach to system optimisation.",
  },
  {
    num: "03",
    title: "Church Production Teams",
    body: "Develop shared workflows, clearer responsibilities and more consistent delivery.",
  },
];

export default async function TrainingPage() {
  const programmes = await getPublishedProgrammes();

  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <SignalHeading as="h1" kicker="[01] DEVELOP YOUR CRAFT">
            Develop your ear.
            <br />
            Understand your tools.
            <br />
            <span className="text-[#38e8ff]">Serve with excellence.</span>
          </SignalHeading>
          <HeroReveal delay={0.18}>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Our training connects audio science, practical engineering and
              musical interpretation. We help participants understand what they
              hear, explain their decisions and approach production with greater
              confidence and discipline.
            </p>
          </HeroReveal>
          <HeroReveal delay={0.28}>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/training/studio-grade-1-masterclass"
                data-cursor="EXPLORE"
                className="daw-cta-primary"
              >
                <span>Explore the Masterclass</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link
                href="/contact?category=Training&source=training:team"
                data-cursor="ENQUIRE"
                className="daw-cta-secondary"
              >
                <span>Discuss Team Training</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </HeroReveal>
        </div>
      </section>

      {/* Learning Paths */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container space-y-14">
          <SignalHeading as="h2" kicker="[02] AUDIENCES">
            Find your learning path.
          </SignalHeading>

          <StaggerGroup
            stagger={0.1}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-white/[0.08] pt-12"
          >
            {PATHS.map((p) => (
              <StaggerItem key={p.num} className="space-y-4">
                <span className="mono-kicker text-[#38e8ff]">{p.num} /</span>
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8]">
                  {p.title}
                </h3>
                <p className="text-base text-[#9aa7ba] leading-relaxed">
                  {p.body}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Programmes List */}
      <section className="ics-section">
        <div className="ics-container space-y-12">
          <SignalHeading as="h2" kicker="[03] PROGRAMMES">
            Structured learning
            <br />
            for intentional sound.
          </SignalHeading>

          <StaggerGroup className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {programmes.map((prog) => {
              const openCohort = prog.cohorts.find((c) => c.status === "OPEN");
              return (
                <StaggerItem key={prog.id}>
                  <article className="py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-7 space-y-3">
                      <p className="mono-kicker text-[11px] text-[#38e8ff]">
                        {prog.category} ·{" "}
                        {openCohort ? "COHORT OPEN" : "ENQUIRY / WAITLIST"}
                      </p>
                      <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-[#f3f5f8]">
                        {prog.title}
                      </h3>
                      <p className="text-lg text-[#9aa7ba] max-w-2xl leading-relaxed">
                        {prog.summary}
                      </p>
                    </div>
                    <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-4">
                      <Link
                        href={`/training/${prog.slug}`}
                        data-cursor="OPEN"
                        className="daw-cta-primary"
                      >
                        <span>Explore the Masterclass</span>
                        <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* Commissioned Organisational Training */}
      <section className="ics-section bg-[#070a0f]">
        <RevealBlock className="ics-container max-w-4xl space-y-6">
          <SignalHeading as="h2" kicker="[04] TEAM TRAINING">
            Help the whole team work better together.
          </SignalHeading>
          <p className="text-lg text-[#9aa7ba] leading-relaxed max-w-2xl">
            Commission training around your equipment, workflows and team
            experience. Suitable programmes can involve engineers, musicians,
            worship leaders and production coordinators.
          </p>
          <div className="pt-2">
            <Link
              href="/contact?category=Training&source=training:organisational"
              className="daw-cta-primary"
            >
              <span>Discuss Organisational Training</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
          </div>
        </RevealBlock>
      </section>
    </PublicShell>
  );
}
