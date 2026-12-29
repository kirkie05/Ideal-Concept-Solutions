import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import {
  HeroReveal,
  RevealBlock,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/RevealBlock";
import {
  ScrollCounter,
  ScrollParallax,
  ScrollRule,
  ScrollSpectrum,
} from "@/components/motion/ScrollEffects";
import { HeroSignalConsole } from "@/components/console/HeroSignalConsole";
import {
  getPublicProducts,
  getPublishedServices,
} from "@/lib/content";

export const dynamic = "force-dynamic";

const EXPERIENCE_STATS = [
  {
    prefix: "Since ",
    value: 2011,
    start: 1998,
    suffix: "",
    label: "Professional audio services",
  },
  {
    prefix: "",
    value: 300,
    start: 0,
    suffix: "+",
    label: "Songs and recording projects",
  },
  {
    prefix: "",
    value: 200,
    start: 0,
    suffix: "+",
    label: "Churches reached through installations",
  },
  {
    prefix: "",
    value: 100,
    start: 0,
    suffix: "+",
    label: "Engineers trained and mentored",
  },
];

export default async function HomePage() {
  const [services, products] = await Promise.all([
    getPublishedServices(),
    getPublicProducts(),
  ]);

  return (
    <PublicShell>
      {/* SECTION 1 — HERO (Full Viewport, Bold Heading + Contained DAW Console) */}
      <section className="relative min-h-[calc(100vh-72px)] flex flex-col justify-between py-14 lg:py-20">
        <div className="ics-container flex-1 flex flex-col justify-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Statement */}
            <div className="lg:col-span-6 space-y-8">
              <SignalHeading as="h1" kicker="[01] THE SIGNAL">
                Studio thinking.
                <br />
                <span className="text-[#38e8ff]">Live sound.</span>
              </SignalHeading>

              <HeroReveal delay={0.2}>
                <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
                  Exceptional sound starts with understanding the music, the
                  system and the people behind it. We bring them together through
                  live production, audiovisual integration and practical audio
                  education.
                </p>
              </HeroReveal>

              <HeroReveal delay={0.3}>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/contact"
                    data-cursor="ENQUIRE"
                    className="daw-cta-primary"
                  >
                    <span>Discuss Your Project</span>
                    <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                  </Link>
                  <Link
                    href="/studio-grade-1"
                    data-cursor="EXPLORE"
                    className="daw-cta-secondary"
                  >
                    <span>Explore Studio Grade 1</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </HeroReveal>
            </div>

            {/* Right Contained Sculptural DAW Console */}
            <HeroReveal delay={0.24} y={36} className="lg:col-span-6">
              <HeroSignalConsole />
            </HeroReveal>
          </div>
        </div>
      </section>

      {/* SECTION 2 — EXPERIENCE STRIP (4-Column Ruled Milestones with Scroll Counters) */}
      <section
        aria-label="Company experience figures"
        className="border-t border-white/[0.08] bg-[#080b10]"
      >
        <div className="ics-container">
          <StaggerGroup className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
            {EXPERIENCE_STATS.map((stat, idx) => (
              <StaggerItem
                key={stat.label}
                className="py-10 lg:py-14 px-2 sm:px-6 first:pl-0"
              >
                <p className="mono-kicker text-[10px] text-[#6c7a8e] mb-3">
                  0{idx + 1} / TRACK RECORD
                </p>
                <p className="font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.04em] text-[#38e8ff]">
                  <ScrollCounter
                    value={stat.value}
                    start={stat.start}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </p>
                <p className="text-sm sm:text-base text-[#9aa7ba] mt-2 leading-snug">
                  {stat.label}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Subtle Kyma-inspired DAW Ribbon */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-[#38e8ff]/25 bg-[#38e8ff]/[0.06] py-3 select-none"
      >
        <div className="flex whitespace-nowrap animate-ics-marquee w-max">
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="mx-8 mono-kicker text-[11px] text-[#38e8ff] flex items-center gap-8"
            >
              <span>IDEAL CONCEPT SOLUTIONS</span>
              <span className="text-white/30">◆</span>
              <span>STUDIO GRADE 1</span>
              <span className="text-white/30">◆</span>
              <span>AUDIO · SYSTEMS · EDUCATION</span>
              <span className="text-white/30">◆</span>
            </span>
          ))}
        </div>
      </div>

      {/* SECTION 3 — COMPANY STATEMENT (Asymmetric Editorial Spread, Zero Card Clutter) */}
      <section className="ics-section">
        <div className="ics-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <SignalHeading as="h2" kicker="[02] WHO WE ARE">
                Sound that serves
                <br />
                the moment.
              </SignalHeading>
            </div>

            <RevealBlock delay={0.12} className="lg:col-span-5 space-y-6 lg:pt-8">
              <p className="text-lg sm:text-xl text-[#f3f5f8] leading-relaxed">
                Ideal Concept Solutions is an audio engineering, live sound
                production, audiovisual integration, consultancy and training
                company established in 2011.
              </p>
              <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                We work with churches, gospel artists, institutions and
                organisations to improve how sound is designed, delivered and
                experienced. Our approach combines engineering knowledge,
                musical understanding and intentional production.
              </p>
              <div className="pt-3">
                <Link
                  href="/about"
                  data-cursor="ABOUT"
                  className="daw-cta-secondary"
                >
                  <span>Meet Ideal Concept Solutions</span>
                  <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                </Link>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* SECTION 4 — SERVICES (5 Generous Ruled Rows) */}
      <section className="ics-section bg-[#070a0f]/70">
        <div className="ics-container space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <SignalHeading as="h2" kicker="[03] WHAT WE DO">
                Every part of the
                <br />
                signal matters.
              </SignalHeading>
            </div>
            <RevealBlock delay={0.1} className="lg:col-span-4 lg:text-right">
              <Link
                href="/services"
                data-cursor="SERVICES"
                className="daw-cta-secondary"
              >
                <span>Explore All Services</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
            </RevealBlock>
          </div>

          <StaggerGroup
            stagger={0.07}
            className="divide-y divide-white/[0.08] border-y border-white/[0.08]"
          >
            {services.map((svc, idx) => (
              <StaggerItem
                key={svc.id}
                className="group py-9 sm:py-11 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center transition-colors hover:bg-white/[0.015] -mx-4 px-4"
              >
                <div className="lg:col-span-1">
                  <span className="inline-flex h-8 w-8 items-center justify-center border border-[#38e8ff]/40 bg-[#38e8ff]/10 font-mono text-xs font-bold text-[#38e8ff]">
                    0{idx + 1}
                  </span>
                </div>

                <div className="lg:col-span-4">
                  <Link
                    href={`/services/${svc.slug}`}
                    data-cursor="VIEW"
                    className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.025em] text-[#f3f5f8] group-hover:text-[#38e8ff] transition-colors block"
                  >
                    {svc.title}
                  </Link>
                </div>

                <div className="lg:col-span-4">
                  <p className="text-base text-[#9aa7ba] leading-relaxed">
                    {svc.shortSummary}
                  </p>
                </div>

                <div className="lg:col-span-3 flex lg:justify-end">
                  <Link
                    href={`/contact?category=${encodeURIComponent(
                      svc.enquiryCategory
                    )}&source=home:service:${svc.slug}`}
                    data-cursor="ENQUIRE"
                    className="daw-cta-secondary text-xs py-3 px-4"
                  >
                    <span>{svc.ctaLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#38e8ff]" />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION 5 — STUDIO GRADE 1 (Spacious Feature + Single Restrained Spectral Art) */}
      <section className="ics-section">
        <div className="ics-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <SignalHeading as="h2" kicker="[04] OUR SIGNATURE APPROACH">
                Bring studio thinking
                <br />
                to the live environment.
              </SignalHeading>

              <RevealBlock delay={0.1} className="space-y-6">
                <p className="prose-measure text-lg text-[#f3f5f8] leading-relaxed">
                  StudioGrade1 pursues the clarity, warmth, depth and balance
                  associated with studio recordings while preserving the energy
                  and authenticity of live performance.
                </p>

                <p className="prose-measure text-base text-[#9aa7ba] leading-relaxed">
                  It brings together system preparation, calibration, creative
                  mixing and intentional sound design.
                </p>

                <div className="pt-2">
                  <Link
                    href="/studio-grade-1"
                    data-cursor="DISCOVER"
                    className="daw-cta-primary"
                  >
                    <span>Discover Studio Grade 1</span>
                    <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                  </Link>
                </div>
              </RevealBlock>
            </div>

            {/* Single Restrained DAW Spectral Module (Animated on Scroll + Subtle Parallax) */}
            <ScrollParallax offset={20} className="lg:col-span-5">
              <RevealBlock direction="right" delay={0.14}>
                <div className="daw-chassis p-8 space-y-6">
                  <div className="flex items-center justify-between mono-kicker text-[10px] text-[#6c7a8e]">
                    <span>STUDIOGRADE1 · SIGNAL DISCIPLINE</span>
                    <span className="text-[#38e8ff]">7 PILLARS</span>
                  </div>

                  <ScrollSpectrum bars={36} variant="gradient" className="w-full h-44" />

                  <ScrollRule accent />

                  <div className="grid grid-cols-2 gap-3 font-mono text-[11px] text-[#9aa7ba]">
                    <span>01 · Real-time clarity</span>
                    <span>02 · Audience engagement</span>
                    <span>03 · Venue consistency</span>
                    <span>04 · Reduced fatigue</span>
                  </div>
                </div>
              </RevealBlock>
            </ScrollParallax>
          </div>
        </div>
      </section>

      {/* SECTION 6 — PUBLICATIONS (Two Approved Publications, Clean Editorial Layout) */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              <SignalHeading as="h2" kicker="[05] KEEP LEARNING">
                Take the learning
                <br />
                beyond the console.
              </SignalHeading>
              <RevealBlock delay={0.1}>
                <p className="prose-measure text-lg text-[#9aa7ba]">
                  Explore practical publications that explain the thinking behind
                  better sound. Revisit difficult ideas and bring more intention
                  to your next soundcheck.
                </p>
              </RevealBlock>
            </div>
            <RevealBlock delay={0.14} className="lg:col-span-4 lg:text-right">
              <Link
                href="/store"
                data-cursor="STORE"
                className="daw-cta-secondary"
              >
                <span>Browse All Resources</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
            </RevealBlock>
          </div>

          <StaggerGroup
            stagger={0.14}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {products.slice(0, 2).map((prod, idx) => {
              const accent = idx === 0 ? "#38e8ff" : "#8b5cf6";
              const ctaText =
                prod.slug === "mixing-fundamentals"
                  ? "Explore the Handbook"
                  : prod.slug === "stage-first"
                  ? "Explore This Issue"
                  : "Explore Resource";
              return (
                <StaggerItem key={prod.id}>
                  <article className="daw-chassis h-full p-8 sm:p-10 flex flex-col justify-between gap-8 group hover:border-white/25 transition-colors">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between gap-4">
                        <span
                          className="mono-kicker text-[11px]"
                          style={{ color: accent }}
                        >
                          {prod.productType.toUpperCase()} ·{" "}
                          {prod.availability.replace("_", " ")}
                        </span>
                        <span className="mono-kicker text-[10px] text-[#6c7a8e]">
                          {prod.edition || "ICS EDITION"}
                        </span>
                      </div>

                      {/* Animated Scroll-Triggered Spectral Cover Header */}
                      <div className="daw-recessed h-32 px-6 flex items-center justify-center overflow-hidden">
                        <ScrollSpectrum
                          bars={36}
                          variant="solid"
                          accent={accent}
                          seedOffset={idx + 1}
                          className="w-full h-24"
                        />
                      </div>

                      <div className="space-y-3">
                        <h3 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.03em] text-[#f3f5f8]">
                          {prod.title}
                        </h3>
                        <p className="mono-kicker text-[11px] text-[#9aa7ba]">
                          {prod.subtitle}
                        </p>
                        <p className="text-base text-[#9aa7ba] leading-relaxed">
                          {prod.summary}
                        </p>
                      </div>
                    </div>

                    <div>
                      <Link
                        href={`/store/${prod.slug}`}
                        data-cursor="EXPLORE"
                        className="daw-cta-primary"
                      >
                        <span>{ctaText}</span>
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

      {/* SECTION 7 — SELECTED WORK, PARTNERSHIPS & CLOSING ACTION */}
      <section className="ics-section">
        <div className="ics-container space-y-24">
          {/* Selected Work + Partnerships Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 pb-20 border-b border-white/[0.08]">
            <RevealBlock className="space-y-6">
              <SignalHeading as="h3" kicker="[06] SELECTED EXPERIENCE">
                Experience behind the teaching.
              </SignalHeading>
              <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed max-w-xl">
                Our work spans recordings, worship gatherings, broadcast mixes
                and installed systems. Explore selected projects and the
                contribution we made to each production.
              </p>
              <Link
                href="/projects"
                data-cursor="WORK"
                className="daw-cta-secondary"
              >
                <span>View Selected Work</span>
                <ArrowUpRight className="h-4 w-4 text-[#8b5cf6]" />
              </Link>
            </RevealBlock>

            <RevealBlock delay={0.12} className="space-y-6">
              <SignalHeading as="h3" kicker="[07] PARTNERSHIPS">
                Connect great equipment with practical understanding.
              </SignalHeading>
              <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed max-w-xl">
                We welcome conversations with manufacturers and distributors
                interested in relevant demonstrations, professional education
                and engagement with audio engineers and worship teams.
              </p>
              <Link
                href="/partnerships"
                data-cursor="PARTNER"
                className="daw-cta-secondary"
              >
                <span>Discuss a Partnership</span>
                <ArrowUpRight className="h-4 w-4 text-[#f59e0b]" />
              </Link>
            </RevealBlock>
          </div>

          {/* Final Spacious Closing Action */}
          <RevealBlock className="max-w-4xl space-y-8">
            <SignalHeading as="h2" kicker="[START A CONVERSATION]">
              What would you like to
              <br />
              <span className="text-[#38e8ff]">make sound better?</span>
            </SignalHeading>
            <p className="text-lg sm:text-xl text-[#9aa7ba] max-w-2xl leading-relaxed">
              A worship space. A recording. A live event. A production team.
              Tell us what you are working on, and let us discuss the next step.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/contact"
                data-cursor="CONTACT"
                className="daw-cta-primary"
              >
                <span>Start a Conversation</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link
                href="/training"
                data-cursor="TRAIN"
                className="daw-cta-secondary"
              >
                <span>Explore Training</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealBlock>
        </div>
      </section>
    </PublicShell>
  );
}
