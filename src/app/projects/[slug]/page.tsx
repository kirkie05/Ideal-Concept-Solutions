import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { getPublishedProjectBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proj = await getPublishedProjectBySlug(slug);
  if (!proj) return { title: "Project Not Found" };
  return {
    title: proj.title,
    description: proj.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-12">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Selected Work</span>
          </Link>

          <SignalHeading
            as="h1"
            kicker={`PROJECTS / ${project.category.toUpperCase()}`}
          >
            {project.title}
          </SignalHeading>

          {/* Metadata Strip — hides absent metadata honestly */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-y border-white/[0.08] py-8">
            <div>
              <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                OUR ROLE
              </dt>
              <dd className="font-display font-bold text-xl text-[#38e8ff] mt-1">
                {project.exactRole}
              </dd>
            </div>
            {project.artistOrOrg && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  ARTIST / ORGANISATION
                </dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {project.artistOrOrg}
                </dd>
              </div>
            )}
            {project.projectDate && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">DATE</dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {project.projectDate}
                </dd>
              </div>
            )}
            {project.location && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  LOCATION
                </dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {project.location}
                </dd>
              </div>
            )}
          </dl>

          {/* Narrative Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="display-sub text-[#f3f5f8]">The assignment</h2>
              <p className="text-lg text-[#9aa7ba] leading-relaxed">
                {project.assignment}
              </p>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <h2 className="display-sub text-[#f3f5f8]">Our contribution</h2>
              <p className="text-lg text-[#9aa7ba] leading-relaxed">
                {project.contribution}
              </p>
            </div>
          </div>

          {project.projectNotes && (
            <div className="border-t border-white/[0.08] pt-10 max-w-3xl space-y-3">
              <h2 className="display-sub text-[#f3f5f8]">Project notes</h2>
              <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                {project.projectNotes}
              </p>
            </div>
          )}

          {project.imageCaption && (
            <p className="font-mono text-xs text-[#6c7a8e] border-l-2 border-white/15 pl-4">
              {project.imageRightsStatus === "ILLUSTRATIVE"
                ? "[ILLUSTRATIVE LABEL] "
                : ""}
              {project.imageCaption}
            </p>
          )}

          {/* Closing CTA */}
          <div className="border-t border-white/[0.08] pt-14 space-y-6">
            <h2 className="display-sub text-[#f3f5f8]">
              Discuss a similar project.
            </h2>
            <p className="text-lg text-[#9aa7ba] max-w-xl">
              Tell us what you are planning and the support you need.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href={`/contact?category=${encodeURIComponent(
                  project.category === "Broadcast"
                    ? "Live Production"
                    : project.category === "Installations"
                    ? "Installation"
                    : project.category === "Live Sound"
                    ? "Live Production"
                    : project.category
                )}&source=project:${project.slug}`}
                className="daw-cta-primary"
              >
                <span>Discuss Your Project</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link href="/projects" className="daw-cta-secondary">
                <span>Back to Selected Work</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
