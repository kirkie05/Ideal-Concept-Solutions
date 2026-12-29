"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const INSIGHT_CATEGORIES = [
  "All Insights",
  "Mixing",
  "System Optimisation",
  "Live Production",
  "Worship Teams",
  "Broadcast",
  "Professional Development",
] as const;

interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  author: string;
  publishedAt: string | null;
}

export function InsightsFilterClient({ articles }: { articles: ArticleCard[] }) {
  const [filter, setFilter] = useState<string>("All Insights");

  const visible =
    filter === "All Insights"
      ? articles
      : articles.filter((a) => a.category === filter);

  return (
    <div className="space-y-12">
      <div
        role="tablist"
        aria-label="Filter insights by topic"
        className="flex flex-wrap gap-2.5"
      >
        {INSIGHT_CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(cat)}
              className={`border px-4 py-2.5 mono-kicker text-[11px] transition-colors ${
                active
                  ? "border-[#38e8ff] bg-[#38e8ff]/12 text-[#38e8ff]"
                  : "border-white/15 bg-[#0c1017] text-[#9aa7ba] hover:border-white/35 hover:text-[#f3f5f8]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="daw-chassis p-10 sm:p-14 space-y-6">
          <p className="mono-kicker text-[#38e8ff]">[EDITORIAL QUEUE]</p>
          <h2 className="display-sub text-[#f3f5f8]">
            New insights are being prepared.
          </h2>
          <p className="text-lg text-[#9aa7ba] max-w-2xl leading-relaxed">
            In the meantime, explore our publications or join the learning list
            below for updates when reviewed articles are published.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/store" className="daw-cta-primary">
              <span>Explore Publications</span>
              <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
            </Link>
            <a href="#footer-learning" className="daw-cta-secondary">
              <span>Get Learning Updates</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {visible.map((article, idx) => (
            <article
              key={article.id}
              className={`daw-chassis p-8 flex flex-col justify-between gap-6 ${
                idx === 0 ? "lg:col-span-2" : ""
              }`}
            >
              <div className="space-y-4">
                <p className="mono-kicker text-[11px] text-[#38e8ff]">
                  {article.category}
                  {article.publishedAt
                    ? ` / ${new Date(article.publishedAt).toLocaleDateString(
                        "en-GB",
                        { dateStyle: "medium" }
                      )}`
                    : ""}
                </p>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f3f5f8]">
                  <Link
                    href={`/insights/${article.slug}`}
                    className="hover:text-[#38e8ff] transition-colors"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="text-base text-[#9aa7ba] leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                <span className="font-mono text-xs text-[#6c7a8e]">
                  By {article.author}
                </span>
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1.5 mono-kicker text-[11px] text-[#38e8ff] hover:underline"
                >
                  <span>Read Article</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
