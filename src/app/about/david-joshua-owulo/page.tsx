import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";

export const metadata: Metadata = {
  title: "David Joshua Owulo — Founder Profile",
  description:
    "Founder & CEO of Ideal Concept Solutions — Audio Engineer, Live Sound Specialist, Consultant & Educator.",
};

const FIVE_PRINCIPLES = [
  {
    num: "01",
    title: "Know God",
    body: "Recognise God as the giver of knowledge, wisdom and understanding.",
  },
  {
    num: "02",
    title: "Understand live sound for houses of worship",
    body: "Develop the competence required to serve worship environments thoughtfully and professionally.",
  },
  {
    num: "03",
    title: "Understand music",
    body: "Interpret musical expression and let it guide sound design and mixing decisions.",
  },
  {
    num: "04",
    title: "Practise optimisation",
    body: "Learn to get the most from available equipment before pursuing upgrades.",
  },
  {
    num: "05",
    title: "Embrace innovation",
    body: "Develop solutions, support indigenous creativity and advance the African audio industry.",
  },
];

export default function FounderProfilePage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-10">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to About ICS</span>
          </Link>

          <SignalHeading as="h1" kicker="FOUNDER PROFILE">
            David Joshua Owulo
          </SignalHeading>

          <p className="mono-kicker text-[#38e8ff] text-xs">
            FOUNDER &amp; CEO · AUDIO ENGINEER · LIVE SOUND SPECIALIST ·
            CONSULTANT · EDUCATOR
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
            <div className="lg:col-span-7 space-y-6 text-lg text-[#9aa7ba] leading-relaxed">
              <p className="text-[#f3f5f8] text-xl">
                David&apos;s interest in sound began with music, electronics and
                a childhood curiosity about the voices inside a radio. That
                curiosity developed into formal audio training and years of
                practical work with churches, artists and production teams.
              </p>
              <p>
                He trained at Kingdom Audio College and Starlight Media
                Institute and has a background in Electrical and Electronics
                Engineering Technology. After supporting church and ministry
                events as a freelancer, he founded Ideal Concept Solutions in
                2011.
              </p>
              <p>
                His experience covers live sound, recording, mixing, mastering,
                system design and training. Through StudioGrade1, he advocates a
                studio-minded approach to live production, where engineering
                choices reflect the music and the purpose of the gathering.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="daw-chassis p-8 space-y-5">
                <p className="mono-kicker text-[10px] text-[#6c7a8e]">
                  VERIFIED BACKGROUND
                </p>
                <dl className="divide-y divide-white/[0.08] text-sm">
                  <div className="py-3.5">
                    <dt className="font-mono text-[11px] text-[#38e8ff]">
                      FOUNDED ICS
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">2011 · Lagos, Nigeria</dd>
                  </div>
                  <div className="py-3.5">
                    <dt className="font-mono text-[11px] text-[#38e8ff]">
                      TRAINING &amp; FOUNDATION
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">
                      Kingdom Audio College · Starlight Media Institute ·
                      Electrical &amp; Electronics Engineering Technology
                    </dd>
                  </div>
                  <div className="py-3.5">
                    <dt className="font-mono text-[11px] text-[#38e8ff]">
                      SIGNATURE PHILOSOPHY
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">
                      StudioGrade1 — Studio-minded live sound &amp; technical
                      education
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Five Principles for Sound Engineers */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container space-y-14">
          <SignalHeading as="h2" kicker="[GUIDING CONVICTIONS]">
            Five principles for
            <br />
            sound engineers.
          </SignalHeading>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {FIVE_PRINCIPLES.map((p) => (
              <div
                key={p.num}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
              >
                <div className="lg:col-span-1">
                  <span className="inline-flex h-9 w-9 items-center justify-center border border-[#38e8ff]/40 bg-[#38e8ff]/10 font-mono text-xs font-bold text-[#38e8ff]">
                    {p.num}
                  </span>
                </div>
                <div className="lg:col-span-5">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8]">
                    {p.title}
                  </h3>
                </div>
                <div className="lg:col-span-6">
                  <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                    {p.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Invite David CTA */}
      <section className="ics-section">
        <div className="ics-container max-w-4xl space-y-6">
          <SignalHeading as="h2" kicker="[ENGAGEMENTS]">
            Invite David to contribute.
          </SignalHeading>
          <p className="text-lg text-[#9aa7ba] leading-relaxed max-w-2xl">
            Enquire about technical engagements, professional training,
            workshops and educational collaborations.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/contact?category=Training&source=founder:teach"
              className="daw-cta-primary"
            >
              <span>Invite David to Teach</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
            <Link
              href="/contact?category=Consultancy&source=founder:technical"
              className="daw-cta-secondary"
            >
              <span>Discuss a Technical Engagement</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
