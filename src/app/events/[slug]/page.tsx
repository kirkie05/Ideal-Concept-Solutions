import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { formatMinorPrice, getPublicEventBySlug } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ev = await getPublicEventBySlug(slug);
  if (!ev) return { title: "Event Not Found" };
  return { title: ev.title, description: ev.summary };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const ev = await getPublicEventBySlug(slug);

  if (!ev) {
    notFound();
  }

  const fee =
    formatMinorPrice(ev.feeMinor, ev.currency) || ev.freeEntryLabel || null;

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-12">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Events</span>
          </Link>

          <SignalHeading
            as="h1"
            kicker={`EVENTS / ${ev.eventType.toUpperCase()} · ${ev.status}`}
          >
            {ev.title}
          </SignalHeading>

          <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
            {ev.introduction}
          </p>

          {/* Status Banners */}
          {ev.status === "CLOSED" && (
            <div className="border border-[#f59e0b]/50 bg-[#f59e0b]/10 p-5 text-sm text-[#f3f5f8]">
              Registration for this event is closed.
            </div>
          )}
          {ev.status === "COMPLETED" && (
            <div className="border border-white/15 bg-[#0e1219] p-5 text-sm text-[#9aa7ba]">
              This event has ended. Join the learning list below to hear about
              future sessions.
            </div>
          )}
          {ev.status === "CANCELLED" && (
            <div className="border border-[#ff3b9a]/50 bg-[#ff3b9a]/10 p-5 text-sm text-[#f3f5f8]">
              This event has been cancelled. Contact us if you need assistance
              with an existing registration.
            </div>
          )}

          {/* Confirmed Logistics Grid */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 border-y border-white/[0.08] py-8">
            {ev.startAt && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">DATE</dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {ev.startAt.toLocaleDateString("en-GB", { dateStyle: "long" })}
                </dd>
              </div>
            )}
            {ev.startAt && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">TIME</dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {ev.startAt.toLocaleTimeString("en-GB", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {ev.endAt
                    ? ` – ${ev.endAt.toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : ""}{" "}
                  ({ev.timezone})
                </dd>
              </div>
            )}
            {ev.format && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  FORMAT
                </dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">{ev.format}</dd>
              </div>
            )}
            {ev.venueOrAccess && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">VENUE</dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {ev.venueOrAccess}
                </dd>
              </div>
            )}
            {ev.facilitators && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">
                  FACILITATORS
                </dt>
                <dd className="text-lg text-[#f3f5f8] mt-1">
                  {ev.facilitators}
                </dd>
              </div>
            )}
            {fee && (
              <div>
                <dt className="mono-kicker text-[10px] text-[#6c7a8e]">FEE</dt>
                <dd className="text-lg text-[#38e8ff] font-mono mt-1">{fee}</dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap gap-4">
            {ev.status === "OPEN" && ev.registrationUrl && (
              <a
                href={ev.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="daw-cta-primary"
              >
                <span>Register for This Event</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </a>
            )}
            <Link
              href={`/contact?category=Training&source=event:${ev.slug}`}
              className="daw-cta-secondary"
            >
              <span>Ask About This Event</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {ev.outcomes.length > 0 && (
            <div className="space-y-4 pt-4">
              <h2 className="display-sub text-[#f3f5f8]">
                What you will explore
              </h2>
              <ul className="space-y-3 text-lg text-[#9aa7ba]">
                {ev.outcomes.map((o, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#38e8ff] pt-1.5">
                      0{idx + 1}
                    </span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {ev.intendedParticipants && (
            <div className="space-y-3">
              <h2 className="display-sub text-[#f3f5f8]">Who should attend</h2>
              <p className="text-lg text-[#9aa7ba] max-w-2xl">
                {ev.intendedParticipants}
              </p>
            </div>
          )}

          {ev.registrationTerms && (
            <div className="space-y-3 border-t border-white/[0.08] pt-8">
              <h2 className="display-sub text-[#f3f5f8]">Before you register</h2>
              <p className="text-base text-[#9aa7ba] max-w-2xl">
                {ev.registrationTerms}
              </p>
              <p className="text-sm text-[#6c7a8e]">
                Need help with participation or accessibility? Contact{" "}
                <a
                  href={`mailto:${ev.accessibilityContact}`}
                  className="underline hover:text-[#38e8ff]"
                >
                  {ev.accessibilityContact}
                </a>
                .
              </p>
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
