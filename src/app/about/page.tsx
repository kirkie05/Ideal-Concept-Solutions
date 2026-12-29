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

export const metadata: Metadata = {
  title: "About Ideal Concept Solutions",
  description:
    "Founded by David Joshua Owulo in 2011 in Lagos, Nigeria — professional audio engineering, live production, audiovisual integration, consultancy and education.",
};

const VALUES = [
  {
    num: "01",
    name: "Excellence",
    body: "Prepare carefully, listen critically and pursue a high standard of delivery.",
    accent: "#38e8ff",
  },
  {
    num: "02",
    name: "Integrity",
    body: "Communicate honestly and take responsibility for entrusted work.",
    accent: "#38e8ff",
  },
  {
    num: "03",
    name: "Knowledge",
    body: "Keep learning and make technical understanding accessible.",
    accent: "#ff3b9a",
  },
  {
    num: "04",
    name: "Creativity",
    body: "Let musical intention guide engineering decisions.",
    accent: "#8b5cf6",
  },
  {
    num: "05",
    name: "Stewardship",
    body: "Use available resources wisely and optimise before recommending more.",
    accent: "#f59e0b",
  },
  {
    num: "06",
    name: "Innovation",
    body: "Explore better methods and support African audio expertise.",
    accent: "#38e8ff",
  },
  {
    num: "07",
    name: "Kingdom-mindedness",
    body: "Serve with purpose, humility and a commitment to the Gospel.",
    accent: "#ff3b9a",
  },
];

export default function AboutPage() {
  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-10">
          <SignalHeading as="h1" kicker="[01] ABOUT ICS">
            Engineering excellence.
            <br />
            <span className="text-[#38e8ff]">Developing people.</span>
          </SignalHeading>

          <HeroReveal delay={0.18}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <p className="lg:col-span-6 text-xl text-[#f3f5f8] leading-relaxed">
                Ideal Concept Solutions was founded by David Joshua Owulo in 2011
                and is headquartered in Lagos, Nigeria. We provide professional
                audio engineering, live production, audiovisual system
                integration, consultancy and education.
              </p>
              <div className="lg:col-span-6 space-y-5 text-lg text-[#9aa7ba] leading-relaxed">
                <p>
                  Our work has a particular focus on houses of worship and gospel
                  production, alongside services for corporate organisations and
                  other institutions.
                </p>
                <p>
                  We believe excellent sound requires technical competence,
                  musical awareness and a clear understanding of purpose. That
                  belief shapes how we design systems, approach production and
                  develop people.
                </p>
              </div>
            </div>
          </HeroReveal>
        </div>
      </section>

      {/* Vision & Mission Split (Kyma Asymmetric Editorial Panels) */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20">
          <RevealBlock className="space-y-5">
            <p className="mono-kicker text-[#38e8ff]">[02] OUR VISION</p>
            <h2 className="display-sub text-[#f3f5f8]">
              Advancing the standard of live sound.
            </h2>
            <p className="text-lg text-[#9aa7ba] leading-relaxed">
              To advance the standard of live sound in houses of worship and
              develop a generation of kingdom-minded audio engineers who combine
              technical excellence, creativity, integrity and innovation.
            </p>
          </RevealBlock>

          <RevealBlock delay={0.12} className="space-y-5">
            <p className="mono-kicker text-[#8b5cf6]">[03] OUR MISSION</p>
            <h2 className="display-sub text-[#f3f5f8]">
              Delivering thoughtful solutions &amp; capable people.
            </h2>
            <p className="text-lg text-[#9aa7ba] leading-relaxed">
              To deliver exceptional audio solutions, develop capable
              professionals and equip organisations with reliable, thoughtfully
              integrated systems.
            </p>
          </RevealBlock>
        </div>
      </section>

      {/* Seven Guiding Values (Kyma Interactive Principles Grid) */}
      <section className="ics-section">
        <div className="ics-container space-y-16">
          <SignalHeading as="h2" kicker="[04] OUR VALUES">
            What guides our work.
          </SignalHeading>

          <StaggerGroup
            stagger={0.07}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {VALUES.map((val) => (
              <StaggerItem key={val.num}>
                <div className="group daw-chassis h-full p-8 min-h-[210px] flex flex-col justify-between transition-colors hover:border-[#38e8ff]/45">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center border font-mono text-xs font-bold"
                      style={{
                        borderColor: `${val.accent}55`,
                        backgroundColor: `${val.accent}14`,
                        color: val.accent,
                      }}
                    >
                      {val.num}
                    </span>
                    <span className="mono-kicker text-[10px] text-[#6c7a8e]">
                      PRINCIPLE
                    </span>
                  </div>

                  <div className="space-y-2.5 pt-6">
                    <h3 className="font-display font-extrabold text-2xl text-[#f3f5f8] group-hover:text-[#38e8ff] transition-colors">
                      {val.name}
                    </h3>
                    <p className="text-sm sm:text-base text-[#9aa7ba] leading-relaxed">
                      {val.body}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Our People & Meet the Founder */}
      <section className="ics-section bg-[#070a0f]">
        <div className="ics-container grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <RevealBlock className="lg:col-span-6 space-y-5">
            <SignalHeading as="h2" kicker="[05] OUR PEOPLE">
              A collaborative team &amp; wider network.
            </SignalHeading>
            <p className="text-lg text-[#9aa7ba] leading-relaxed">
              A core team of more than 12 people works with a wider professional
              network to deliver projects and develop practical resources.
              Through training and mentorship, we have supported more than 100
              engineers, including professionals now working outside Nigeria.
            </p>
          </RevealBlock>

          <RevealBlock
            delay={0.14}
            className="lg:col-span-6 daw-chassis p-8 sm:p-10 space-y-6"
          >
            <p className="mono-kicker text-[#38e8ff]">[06] MEET THE FOUNDER</p>
            <h3 className="font-display font-extrabold text-3xl text-[#f3f5f8]">
              David Joshua Owulo
            </h3>
            <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
              David Joshua Owulo is an audio engineer, live sound specialist,
              consultant and educator whose work connects technical excellence
              with musical understanding and purposeful service.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/about/david-joshua-owulo"
                data-cursor="FOUNDER"
                className="daw-cta-primary"
              >
                <span>Meet David Joshua Owulo</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link href="/contact" className="daw-cta-secondary">
                <span>Work With Us</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </RevealBlock>
        </div>
      </section>
    </PublicShell>
  );
}
