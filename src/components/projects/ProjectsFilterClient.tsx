"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  RevealBlock,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/RevealBlock";

const CATEGORIES = [
  "All Projects",
  "Recording",
  "Mixing & Mastering",
  "Live Sound",
  "Broadcast",
  "Installations",
] as const;

interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  exactRole: string;
  projectDate: string;
  location: string;
  summary: string;
}

export function ProjectsFilterClient({ projects }: { projects: ProjectItem[] }) {
  const [filter, setFilter] = useState<string>("All Projects");

  const visible =
    filter === "All Projects"
      ? projects
      : projects.filter((p) => p.category === filter);

  return (
    <div className="space-y-12">
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap gap-2.5"
      >
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(cat)}
              data-cursor="FILTER"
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
        <RevealBlock>
          <div className="daw-chassis p-10 sm:p-14 space-y-5">
            <p className="mono-kicker text-[#38e8ff]">[NO MATCHING PROJECTS]</p>
            <p className="font-display font-bold text-2xl text-[#f3f5f8]">
              No published projects match this category yet.
            </p>
            <p className="text-base text-[#9aa7ba] max-w-xl">
              Explore all projects or contact us about your requirements.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => setFilter("All Projects")}
                className="daw-cta-secondary"
              >
                <span>Explore All Projects</span>
              </button>
              <Link href="/contact" className="daw-cta-primary">
                <span>Discuss Your Project</span>
                <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
              </Link>
            </div>
          </div>
        </RevealBlock>
      ) : (
        <StaggerGroup
          key={filter}
          stagger={0.08}
          className="divide-y divide-white/[0.08] border-y border-white/[0.08]"
        >
          {visible.map((proj, idx) => (
            <StaggerItem key={proj.id}>
              <article className="py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:bg-white/[0.015] -mx-4 px-4 transition-colors">
                <div className="lg:col-span-1">
                  <span className="font-mono text-xs text-[#6c7a8e]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="lg:col-span-5 space-y-2">
                  <p className="mono-kicker text-[11px] text-[#38e8ff]">
                    ROLE / {proj.exactRole}
                  </p>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#f3f5f8]">
                    <Link
                      href={`/projects/${proj.slug}`}
                      data-cursor="VIEW"
                      className="hover:text-[#38e8ff] transition-colors"
                    >
                      {proj.title}
                    </Link>
                  </h2>
                  <p className="font-mono text-xs text-[#6c7a8e]">
                    {[proj.category, proj.projectDate, proj.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                <div className="lg:col-span-4">
                  <p className="text-base text-[#9aa7ba] leading-relaxed">
                    {proj.summary}
                  </p>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  <Link
                    href={`/projects/${proj.slug}`}
                    data-cursor="OPEN"
                    className="daw-cta-secondary text-xs py-2.5 px-4"
                  >
                    <span>View Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#38e8ff]" />
                  </Link>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
