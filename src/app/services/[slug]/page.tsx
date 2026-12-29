import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import {
  getPublishedProjects,
  getPublishedServiceBySlug,
} from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.seoTitle || service.title,
    description: service.seoDescription || service.shortSummary,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, projects] = await Promise.all([
    getPublishedServiceBySlug(slug),
    getPublishedProjects(),
  ]);

  if (!service) {
    notFound();
  }

  const relatedProjects = projects.filter((p) =>
    p.relatedServiceSlugs.includes(service.slug)
  );
  const enquiryHref = `/contact?category=${encodeURIComponent(
    service.enquiryCategory
  )}&source=service:${service.slug}`;

  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All Services</span>
          </Link>

          <SignalHeading as="h1" kicker={service.kicker}>
            {service.headline}
          </SignalHeading>

          <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
            {service.body}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {service.tags.map((tag) => (
              <span
                key={tag}
                className="border border-white/10 bg-[#0d1118] px-3 py-1 font-mono text-[11px] text-[#9aa7ba]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              href={enquiryHref}
              data-cursor="ENQUIRE"
              className="daw-cta-primary"
            >
              <span>{service.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
            {service.relatedLinkLabel && service.relatedLinkHref && (
              <Link
                href={service.relatedLinkHref}
                className="daw-cta-secondary"
              >
                <span>{service.relatedLinkLabel}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Scope List */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <SignalHeading as="h2" kicker="[SCOPE & DELIVERABLES]">
                {service.scopeTitle}
              </SignalHeading>
            </div>

            <div className="lg:col-span-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {service.scopeItems.map((item, idx) => (
                <div key={idx} className="py-6 flex items-start gap-5">
                  <span className="font-mono text-xs font-bold text-[#38e8ff] pt-1">
                    0{idx + 1}
                  </span>
                  <p className="text-lg text-[#f3f5f8] leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Optional Extra Section (Spaces we serve / Before we begin / Build a shared understanding) */}
      {service.extraHeading && service.extraBody && (
        <section className="ics-section">
          <div className="ics-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5">
                <h2 className="display-sub text-[#f3f5f8]">
                  {service.extraHeading}
                </h2>
              </div>
              <div className="lg:col-span-7">
                <p className="text-lg sm:text-xl text-[#9aa7ba] leading-relaxed max-w-2xl">
                  {service.extraBody}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Related Selected Work (FR-03) */}
      {relatedProjects.length > 0 && (
        <section className="ics-section bg-[#070a0f]">
          <div className="ics-container space-y-12">
            <SignalHeading as="h2" kicker="[RELATED WORK]">
              Experience behind the craft.
            </SignalHeading>
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {relatedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  <div className="lg:col-span-5">
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="font-display font-bold text-2xl text-[#f3f5f8] hover:text-[#38e8ff] transition-colors"
                    >
                      {proj.title}
                    </Link>
                  </div>
                  <div className="lg:col-span-4 font-mono text-xs text-[#38e8ff] uppercase">
                    ROLE / {proj.exactRole}
                  </div>
                  <div className="lg:col-span-3 lg:text-right">
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="daw-cta-secondary text-xs py-2.5 px-4"
                    >
                      <span>View Project</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Closing Contextual Enquiry */}
      <section className="ics-section">
        <div className="ics-container max-w-4xl space-y-6">
          <SignalHeading as="h2" kicker="[NEXT STEP]">
            {service.closingHeading || "Ready to discuss your project?"}
          </SignalHeading>
          <p className="text-lg text-[#9aa7ba] leading-relaxed max-w-2xl">
            {service.closingBody}
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href={enquiryHref}
              data-cursor="ENQUIRE"
              className="daw-cta-primary"
            >
              <span>{service.secondaryCtaLabel || service.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
            {service.secondaryCtaHref &&
              !service.secondaryCtaHref.startsWith("/contact") && (
                <Link
                  href={service.secondaryCtaHref}
                  className="daw-cta-secondary"
                >
                  <span>{service.secondaryCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
