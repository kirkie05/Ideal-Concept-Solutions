import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

export default function NotFound() {
  return (
    <PublicShell showLearningList={false}>
      <section className="py-28 lg:py-40">
        <div className="ics-container max-w-3xl space-y-7">
          <p className="mono-kicker text-[#38e8ff]">404 / CHANNEL NOT FOUND</p>
          <h1 className="display-hero text-[#f3f5f8]">
            This channel is unavailable.
          </h1>
          <p className="text-lg text-[#9aa7ba] leading-relaxed">
            The page may have moved, or the address may be incorrect. Return to
            the overview or explore our services.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/" className="daw-cta-primary">
              <span>Back to Home</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
            <Link href="/services" className="daw-cta-secondary">
              <span>Explore Services</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
