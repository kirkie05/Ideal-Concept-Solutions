import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { SignalHeading } from "@/components/motion/SignalHeading";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    getPublishedArticleBySlug(slug),
    getPublishedArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const related = allArticles
    .filter((a) => a.slug !== article.slug)
    .slice(0, 2);

  return (
    <PublicShell>
      <article className="py-20 lg:py-32">
        <div className="ics-container max-w-4xl space-y-10">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] hover:text-[#38e8ff]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Insights</span>
          </Link>

          <SignalHeading
            as="h1"
            kicker={`INSIGHTS / ${article.category.toUpperCase()}`}
          >
            {article.title}
          </SignalHeading>

          <p className="text-xl text-[#9aa7ba] leading-relaxed">
            {article.excerpt}
          </p>

          <p className="mono-kicker text-xs text-[#6c7a8e] border-y border-white/[0.08] py-4">
            By {article.author}
            {article.publishedAt
              ? ` · ${article.publishedAt.toLocaleDateString("en-GB", {
                  dateStyle: "long",
                })}`
              : ""}
          </p>

          <div className="space-y-6 text-lg text-[#cbd5e1] leading-relaxed prose-measure">
            {article.body.split(/\n\n+/).map((block, idx) =>
              block.startsWith("## ") ? (
                <h2
                  key={idx}
                  className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8] pt-6"
                >
                  {block.replace(/^##\s+/, "")}
                </h2>
              ) : (
                <p key={idx}>{block}</p>
              )
            )}
          </div>

          <div className="border-t border-white/[0.08] pt-12 space-y-5">
            <h2 className="display-sub text-[#f3f5f8]">Continue learning.</h2>
            <p className="text-base text-[#9aa7ba]">
              Explore related publications, practical resources and training
              opportunities.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/store" className="daw-cta-primary">
                <span>Explore Resources</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
              <Link href="/insights" className="daw-cta-secondary">
                <span>Back to Insights</span>
              </Link>
            </div>
          </div>

          {related.length > 0 && (
            <div className="border-t border-white/[0.08] pt-12 space-y-6">
              <p className="mono-kicker text-[#38e8ff]">[RELATED INSIGHTS]</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    href={`/insights/${r.slug}`}
                    className="daw-chassis p-6 space-y-2 hover:border-[#38e8ff]/50 transition-colors"
                  >
                    <p className="mono-kicker text-[10px] text-[#38e8ff]">
                      {r.category}
                    </p>
                    <h3 className="font-display font-bold text-xl text-[#f3f5f8]">
                      {r.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </PublicShell>
  );
}
