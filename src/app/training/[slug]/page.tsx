import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { ReleaseInterestForm } from "@/components/forms/ReleaseInterestForm";
import {
  formatMinorPrice,
  getPublishedProgrammeBySlug,
} from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prog = await getPublishedProgrammeBySlug(slug);
  if (!prog) return { title: "Programme Not Found" };
  return {
    title: prog.title,
    description: prog.summary,
  };
}

export default async function ProgrammeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const programme = await getPublishedProgrammeBySlug(slug);

  if (!programme) {
    notFound();
  }

  const activeCohort =
    programme.cohorts.find((c) => c.status === "OPEN") ||
    programme.cohorts.find((c) => c.status === "CLOSED") ||
    programme.cohorts.find((c) => c.status === "CANCELLED") ||
    null;

  const isRegistrationOpen =
    activeCohort &&
    activeCohort.status === "OPEN" &&
    (!activeCohort.registrationClosesAt ||
      activeCohort.registrationClosesAt > new Date());

  return (
    <PublicShell>
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-8">
          <Link
            href="/training"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Training</span>
          </Link>

          <SignalHeading
            as="h1"
            kicker={`TRAINING / ${programme.category.toUpperCase()}`}
          >
            {programme.title}
          </SignalHeading>

          <p className="display-sub text-[#38e8ff]">{programme.tagline}</p>

          <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
            {programme.summary}
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            {isRegistrationOpen && activeCohort.externalRegistrationUrl ? (
              <a
                href={activeCohort.externalRegistrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="daw-cta-primary"
              >
                <span>Register for This Cohort</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </a>
            ) : (
              <Link
                href={`/contact?category=Training&source=programme:${programme.slug}`}
                className="daw-cta-primary"
              >
                <span>Enquire About the Next Masterclass</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
            )}
            <Link
              href={`/contact?category=Training&source=programme-team:${programme.slug}`}
              className="daw-cta-secondary"
            >
              <span>Discuss Team Participation</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Confirmed Cohort Panel (Only shown when an approved cohort exists — FR-09) */}
      {activeCohort && (
        <section className="ics-section bg-[#080b10]">
          <div className="ics-container">
            <div className="daw-chassis p-8 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="mono-kicker text-[#38e8ff]">
                    COHORT SCHEDULE · {activeCohort.status}
                  </p>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8] mt-1">
                    {activeCohort.name}
                  </h2>
                </div>
              </div>

              {activeCohort.status === "CANCELLED" ? (
                <p className="text-base text-[#ff3b9a]">
                  This cohort has been cancelled. Contact us if you need
                  assistance with an existing registration.
                </p>
              ) : activeCohort.status === "CLOSED" || !isRegistrationOpen ? (
                <p className="text-base text-[#f59e0b]">
                  Registration for this cohort is closed. You can enquire about
                  future opportunities below.
                </p>
              ) : null}

              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                {activeCohort.deliveryFormat && (
                  <div>
                    <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                      Delivery
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">
                      {activeCohort.deliveryFormat}
                    </dd>
                  </div>
                )}
                {activeCohort.startAt && (
                  <div>
                    <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                      Dates
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">
                      {activeCohort.startAt.toLocaleDateString("en-GB", {
                        dateStyle: "medium",
                      })}
                      {activeCohort.endAt
                        ? ` — ${activeCohort.endAt.toLocaleDateString("en-GB", {
                            dateStyle: "medium",
                          })}`
                        : ""}
                    </dd>
                  </div>
                )}
                {activeCohort.timezone && (
                  <div>
                    <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                      Timezone
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">
                      {activeCohort.timezone}
                    </dd>
                  </div>
                )}
                {activeCohort.venueOrAccess && (
                  <div>
                    <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                      Location
                    </dt>
                    <dd className="text-[#f3f5f8] mt-1">
                      {activeCohort.venueOrAccess}
                    </dd>
                  </div>
                )}
                {formatMinorPrice(
                  activeCohort.feeMinor,
                  activeCohort.currency
                ) && (
                  <div>
                    <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                      Fee
                    </dt>
                    <dd className="text-[#38e8ff] font-mono mt-1">
                      {formatMinorPrice(
                        activeCohort.feeMinor,
                        activeCohort.currency
                      )}
                    </dd>
                  </div>
                )}
              </dl>

              {activeCohort.participationTerms && (
                <p className="text-xs text-[#6c7a8e] border-t border-white/[0.08] pt-4">
                  {activeCohort.participationTerms}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Curriculum / Areas of Learning */}
      <section className="ics-section">
        <div className="ics-container space-y-14">
          <SignalHeading as="h2" kicker="[AREAS OF LEARNING]">
            Programme outline.
          </SignalHeading>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {programme.curriculum.map((mod, idx) => (
              <div
                key={idx}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-5">
                  <h3 className="font-display font-bold text-2xl text-[#f3f5f8]">
                    {mod.title}
                  </h3>
                </div>
                <div className="lg:col-span-7">
                  <p className="text-base sm:text-lg text-[#9aa7ba] leading-relaxed">
                    {mod.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {programme.deliveryNotes && (
            <p className="font-mono text-xs text-[#6c7a8e] max-w-2xl">
              {programme.deliveryNotes}
            </p>
          )}
        </div>
      </section>

      {/* Who should enquire + Outcomes */}
      <section className="ics-section bg-[#080b10]">
        <div className="ics-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="display-sub text-[#f3f5f8]">Who should enquire?</h2>
            <p className="text-lg text-[#9aa7ba] leading-relaxed">
              {programme.intendedParticipants}
            </p>
            {programme.prerequisites && (
              <p className="text-base text-[#6c7a8e] leading-relaxed">
                {programme.prerequisites}
              </p>
            )}
          </div>

          {programme.outcomes.length > 0 && (
            <div className="lg:col-span-6 space-y-5">
              <h2 className="display-sub text-[#f3f5f8]">What you will learn</h2>
              <ul className="space-y-3.5">
                {programme.outcomes.map((out, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-base text-[#9aa7ba]"
                  >
                    <span className="font-mono text-xs text-[#38e8ff] pt-1">
                      0{i + 1}
                    </span>
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Waitlist / Interest Capture */}
      <section className="ics-section">
        <div className="ics-container max-w-4xl space-y-8">
          <ReleaseInterestForm
            sourceType="PROGRAMME"
            sourceSlug={programme.slug}
            sourceTitle={programme.title}
            heading={`Join the interest list for ${programme.title}.`}
          />
        </div>
      </section>
    </PublicShell>
  );
}
