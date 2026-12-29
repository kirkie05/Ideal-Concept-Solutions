import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { getPublicEvents } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Explore confirmed masterclasses, practical workshops and professional learning events from Ideal Concept Solutions.",
};

export default async function EventsPage() {
  const events = await getPublicEvents();

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-16">
          <div className="space-y-6">
            <SignalHeading as="h1" kicker="[01] LEARN TOGETHER">
              Learn together.
              <br />
              Put the ideas into practice.
            </SignalHeading>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Explore confirmed masterclasses, practical workshops and
              professional learning events from Ideal Concept Solutions.
            </p>
          </div>

          {events.length === 0 ? (
            <div className="daw-chassis p-10 sm:p-14 space-y-6 max-w-4xl">
              <p className="mono-kicker text-[#38e8ff]">[UPCOMING SCHEDULE]</p>
              <h2 className="display-sub text-[#f3f5f8]">
                The next session is being planned.
              </h2>
              <p className="text-lg text-[#9aa7ba] leading-relaxed max-w-2xl">
                Join the learning list below to hear when dates and registration
                details are released, or speak with us about hosting training
                for your team.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <a href="#events-learning" className="daw-cta-primary">
                  <span>Get Event Updates</span>
                  <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                </a>
                <Link
                  href="/contact?category=Training&source=events:host"
                  className="daw-cta-secondary"
                >
                  <span>Discuss Hosting a Workshop</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {events.map((ev) => (
                <article
                  key={ev.id}
                  className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                >
                  <div className="lg:col-span-6 space-y-2">
                    <p className="mono-kicker text-[11px] text-[#38e8ff]">
                      {ev.eventType.toUpperCase()} · {ev.status}
                    </p>
                    <h2 className="font-display font-extrabold text-3xl text-[#f3f5f8]">
                      <Link
                        href={`/events/${ev.slug}`}
                        className="hover:text-[#38e8ff] transition-colors"
                      >
                        {ev.title}
                      </Link>
                    </h2>
                    <p className="text-base text-[#9aa7ba]">{ev.summary}</p>
                  </div>
                  <div className="lg:col-span-4 font-mono text-xs text-[#9aa7ba] space-y-1">
                    {ev.startAt && (
                      <p>
                        {ev.startAt.toLocaleDateString("en-GB", {
                          dateStyle: "long",
                        })}{" "}
                        · {ev.timezone}
                      </p>
                    )}
                    {ev.format && (
                      <p className="text-[#6c7a8e]">
                        {ev.format}
                        {ev.venueOrAccess ? ` · ${ev.venueOrAccess}` : ""}
                      </p>
                    )}
                  </div>
                  <div className="lg:col-span-2 lg:text-right">
                    <Link
                      href={`/events/${ev.slug}`}
                      className="daw-cta-secondary text-xs py-2.5 px-4"
                    >
                      <span>View Event Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div id="events-learning" />
        </div>
      </section>
    </PublicShell>
  );
}
