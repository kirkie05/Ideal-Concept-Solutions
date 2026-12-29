"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  RevealBlock,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/RevealBlock";
import { ScrollRule, ScrollSpectrum } from "@/components/motion/ScrollEffects";

const FILTERS = [
  "All Resources",
  "Books",
  "Journals",
  "Toolkits",
  "Video Training",
] as const;

const FILTER_MAP: Record<string, string | null> = {
  "All Resources": null,
  Books: "Book",
  Journals: "Journal",
  Toolkits: "Toolkit",
  "Video Training": "Video Training",
};

const STORE_FAQS = [
  {
    q: "How do I receive my purchase?",
    a: "The product page and checkout describe the format, access arrangements and delivery method for that resource. Please review them before purchasing.",
  },
  {
    q: "Can my whole team use one copy?",
    a: "Permitted use depends on the product terms. Contact us to discuss team access or organisational training.",
  },
  {
    q: "I need help with an order.",
    a: "Send your order reference and the email address used at checkout to our support contact. Do not send payment-card details.",
  },
];

interface StoreProduct {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  productType: string;
  edition: string;
  summary: string;
  availability: string;
}

export function StoreCatalogClient({ products }: { products: StoreProduct[] }) {
  const [activeFilter, setActiveFilter] = useState<string>("All Resources");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const mappedType = FILTER_MAP[activeFilter];
  const visible = mappedType
    ? products.filter((p) => p.productType === mappedType)
    : products;

  return (
    <div className="space-y-24">
      {/* Category Filters */}
      <div className="space-y-10">
        <div
          role="tablist"
          aria-label="Filter resources by category"
          className="flex flex-wrap gap-2.5"
        >
          {FILTERS.map((f) => {
            const active = activeFilter === f;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(f)}
                data-cursor="FILTER"
                className={`border px-4 py-2.5 mono-kicker text-[11px] transition-colors ${
                  active
                    ? "border-[#38e8ff] bg-[#38e8ff]/12 text-[#38e8ff]"
                    : "border-white/15 bg-[#0c1017] text-[#9aa7ba] hover:border-white/35 hover:text-[#f3f5f8]"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>

        {/* Product Grid or Honest Empty Filter State */}
        {visible.length === 0 ? (
          <RevealBlock>
            <div className="daw-chassis p-10 sm:p-14 space-y-5">
              <p className="mono-kicker text-[#38e8ff]">[EMPTY CATEGORY]</p>
              <p className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8] max-w-2xl">
                There are no published resources in this category yet.
              </p>
              <p className="text-base text-[#9aa7ba] max-w-xl">
                Explore another category or join the learning list below for
                updates when new resources are released.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter("All Resources")}
                className="daw-cta-secondary"
              >
                <span>View All Resources</span>
              </button>
            </div>
          </RevealBlock>
        ) : (
          <StaggerGroup
            key={activeFilter}
            stagger={0.12}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {visible.map((prod, idx) => {
              const accent = idx % 2 === 0 ? "#38e8ff" : "#8b5cf6";
              const btnLabel =
                prod.slug === "mixing-fundamentals"
                  ? "Explore the Handbook"
                  : prod.slug === "stage-first"
                  ? "Explore This Issue"
                  : "Explore Resource";

              return (
                <StaggerItem key={prod.id}>
                  <article className="daw-chassis h-full p-8 sm:p-10 flex flex-col justify-between gap-8 hover:border-white/25 transition-colors">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className="mono-kicker text-[11px]"
                          style={{ color: accent }}
                        >
                          {prod.productType.toUpperCase()}
                        </span>
                        <span className="border border-white/15 px-2.5 py-1 font-mono text-[10px] text-[#9aa7ba] uppercase">
                          {prod.availability.replace("_", " ")}
                        </span>
                      </div>

                      <div className="daw-recessed h-32 px-6 flex items-center justify-center overflow-hidden">
                        <ScrollSpectrum
                          bars={36}
                          variant="solid"
                          accent={accent}
                          seedOffset={idx + 3}
                          className="w-full h-24"
                        />
                      </div>

                      <div className="space-y-2.5">
                        <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-[-0.03em] text-[#f3f5f8]">
                          {prod.title}
                        </h2>
                        <p className="mono-kicker text-[11px] text-[#9aa7ba]">
                          {prod.subtitle}
                        </p>
                        <p className="text-base text-[#9aa7ba] leading-relaxed">
                          {prod.summary}
                        </p>
                      </div>
                    </div>

                    <div>
                      <Link
                        href={`/store/${prod.slug}`}
                        data-cursor="OPEN"
                        className="daw-cta-primary"
                      >
                        <span>{btnLabel}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}
      </div>

      <ScrollRule />

      {/* Team Access Callout */}
      <RevealBlock className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-3">
          <p className="mono-kicker text-[#38e8ff]">[ORGANISATIONAL ACCESS]</p>
          <h2 className="display-sub text-[#f3f5f8]">
            Help your team learn together.
          </h2>
          <p className="text-base sm:text-lg text-[#9aa7ba] max-w-2xl">
            Contact us to discuss team access, organisational use or training
            built around the publications.
          </p>
        </div>
        <div className="lg:col-span-4 lg:text-right">
          <Link
            href="/contact?category=Training&source=store:team-access"
            className="daw-cta-secondary"
          >
            <span>Discuss Team Access</span>
            <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
          </Link>
        </div>
      </RevealBlock>

      <ScrollRule />

      {/* Store Questions Accordion (Kyma-style numbered FAQ rows) */}
      <RevealBlock className="space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mono-kicker text-[#38e8ff] mb-3">[STORE QUESTIONS]</p>
            <h2 className="display-sub text-[#f3f5f8]">
              Frequently asked questions.
            </h2>
          </div>
          <Link
            href="/contact?category=Products&source=store:questions"
            className="daw-cta-secondary"
          >
            <span>Contact Us About a Product</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {STORE_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left group"
                >
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center border border-[#38e8ff]/40 bg-[#38e8ff]/10 font-mono text-[11px] font-bold text-[#38e8ff]">
                      0{idx + 1}
                    </span>
                    <span className="font-display font-bold text-xl text-[#f3f5f8] group-hover:text-[#38e8ff] transition-colors">
                      {item.q}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-[#9aa7ba] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#38e8ff]" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pl-11 pt-4 text-base text-[#9aa7ba] max-w-2xl leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </RevealBlock>
    </div>
  );
}
