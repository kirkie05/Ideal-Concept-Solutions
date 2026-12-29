import React from "react";
import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import { InsightsFilterClient } from "@/components/insights/InsightsFilterClient";
import { getPublishedArticles } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Practical explanations, production lessons and ideas for engineers, musicians and teams who want to listen more carefully and work more intentionally.",
};

export default async function InsightsPage() {
  const articles = await getPublishedArticles();

  return (
    <PublicShell>
      <section className="py-20 lg:py-32">
        <div className="ics-container space-y-16">
          <div className="space-y-6">
            <SignalHeading as="h1" kicker="[01] THE THINKING BEHIND THE SOUND">
              Understand the decisions
              <br />
              behind better sound.
            </SignalHeading>
            <p className="prose-measure text-lg sm:text-xl text-[#9aa7ba] leading-relaxed">
              Practical explanations, production lessons and ideas for
              engineers, musicians and teams who want to listen more carefully
              and work more intentionally.
            </p>
          </div>

          <InsightsFilterClient
            articles={articles.map((a) => ({
              id: a.id,
              slug: a.slug,
              title: a.title,
              category: a.category,
              excerpt: a.excerpt,
              author: a.author,
              publishedAt: a.publishedAt ? a.publishedAt.toISOString() : null,
            }))}
          />
          <div id="footer-learning" />
        </div>
      </section>
    </PublicShell>
  );
}
