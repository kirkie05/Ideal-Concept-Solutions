import React from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";

interface PolicyPageViewProps {
  title: string;
  summary: string;
  body: string;
  updatedAt: Date | null;
}

export function PolicyPageView({
  title,
  summary,
  body,
  updatedAt,
}: PolicyPageViewProps) {
  return (
    <PublicShell showLearningList={false}>
      <article className="py-20 lg:py-32">
        <div className="ics-container max-w-4xl space-y-10">
          <SignalHeading as="h1" kicker="[POLICY & INFORMATION]">
            {title}
          </SignalHeading>
          <p className="text-xl text-[#9aa7ba] leading-relaxed">{summary}</p>
          <p className="mono-kicker text-xs text-[#6c7a8e] border-y border-white/[0.08] py-4">
            Last updated:{" "}
            {updatedAt
              ? updatedAt.toLocaleDateString("en-GB", { dateStyle: "long" })
              : "28 December 2026"}
          </p>

          <div className="space-y-6 text-base sm:text-lg text-[#cbd5e1] leading-relaxed prose-measure">
            {body.split(/\n\n+/).map((block, idx) =>
              block.startsWith("## ") ? (
                <h2
                  key={idx}
                  className="font-display font-bold text-2xl text-[#f3f5f8] pt-6"
                >
                  {block.replace(/^##\s+/, "")}
                </h2>
              ) : (
                <p key={idx}>{block}</p>
              )
            )}
          </div>

          <p className="border-t border-white/[0.08] pt-8 text-sm text-[#9aa7ba]">
            Questions about this policy? Email{" "}
            <a
              href="mailto:idealconceptsolutions@gmail.com"
              className="text-[#38e8ff] underline"
            >
              idealconceptsolutions@gmail.com
            </a>
            .
          </p>
        </div>
      </article>
    </PublicShell>
  );
}
