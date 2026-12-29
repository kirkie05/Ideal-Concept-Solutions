import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { ProjectsFilterClient } from "@/components/projects/ProjectsFilterClient";
import { getPublishedProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects — Selected Work",
  description:
    "Explore selected recordings, live productions, broadcast mixes and systems with exact engineering roles documented by Ideal Concept Solutions.",
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-16">
          <div className="space-y-6">
            <SignalHeading as="h1" kicker="[01] SELECTED WORK">
              Experience behind
              <br />
              the sound.
            </SignalHeading>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Explore a selection of the recordings, live productions and
              systems that form our professional experience. Each project
              identifies the contribution made by David Joshua Owulo or Ideal
              Concept Solutions.
            </p>
          </div>

          <ProjectsFilterClient projects={projects} />

          <div className="border-t border-white/[0.08] pt-16 max-w-3xl space-y-6">
            <h2 className="display-sub text-[#f3f5f8]">
              Planning a production or installation? Let&apos;s discuss what it
              needs.
            </h2>
            <Link href="/contact" className="daw-cta-primary">
              <span>Discuss Your Project</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
