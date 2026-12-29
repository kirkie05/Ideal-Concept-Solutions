"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, BookOpen } from "lucide-react";

export interface SamplePage {
  pageNumber: number;
  section: string;
  heading: string;
  body: string;
  callout?: string;
}

interface ProductPreviewModalProps {
  productTitle: string;
  triggerLabel: string;
  pages: SamplePage[];
}

export function ProductPreviewModal({
  productTitle,
  triggerLabel,
  pages,
}: ProductPreviewModalProps) {
  const [open, setOpen] = useState(false);
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") {
        setPageIdx((i) => Math.min(pages.length - 1, i + 1));
      }
      if (e.key === "ArrowLeft") {
        setPageIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, pages.length]);

  const current = pages[pageIdx];

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setPageIdx(0);
          setOpen(true);
        }}
        data-cursor="PREVIEW"
        className="daw-cta-primary"
      >
        <BookOpen className="h-4 w-4 text-[#38e8ff]" />
        <span>{triggerLabel}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${productTitle} — Preview`}
          className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div className="daw-chassis w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div>
                <p className="mono-kicker text-[10px] text-[#38e8ff]">
                  APPROVED SAMPLE PREVIEW
                </p>
                <h2 className="font-display font-bold text-xl text-[#f3f5f8] mt-0.5">
                  {productTitle} — Preview
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 mono-kicker text-[10px] text-[#f3f5f8] hover:border-[#38e8ff]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Close Preview</span>
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-10 overflow-y-auto flex-1 space-y-6">
              <p className="text-xs font-mono text-[#6c7a8e]">
                This sample introduces the resource. Review the product page for
                the full description and access details.
              </p>

              {current ? (
                <article className="daw-recessed p-6 sm:p-8 space-y-5">
                  <p className="mono-kicker text-[#38e8ff]">{current.section}</p>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f5f8] leading-snug">
                    {current.heading}
                  </h3>
                  <p className="text-base text-[#cbd5e1] leading-relaxed">
                    {current.body}
                  </p>
                  {current.callout && (
                    <div className="border-l-2 border-[#38e8ff] bg-[#38e8ff]/5 pl-4 py-3 text-sm text-[#9aa7ba]">
                      {current.callout}
                    </div>
                  )}
                </article>
              ) : (
                <div className="daw-recessed p-8 space-y-4 text-center">
                  <p className="text-[#f3f5f8] font-display font-bold text-lg">
                    The preview could not be loaded.
                  </p>
                  <p className="text-sm text-[#9aa7ba]">
                    Please try again or contact us for more information.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="daw-cta-secondary"
                  >
                    Back to Product
                  </button>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            {pages.length > 0 && (
              <div className="border-t border-white/[0.08] px-6 py-4 flex items-center justify-between gap-4">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2 mono-kicker text-[11px] text-[#f3f5f8] disabled:opacity-35 hover:border-[#38e8ff]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous Page</span>
                </button>

                <span className="mono-kicker text-[11px] text-[#9aa7ba]">
                  Page {pageIdx + 1} of {pages.length}
                </span>

                <button
                  type="button"
                  disabled={pageIdx >= pages.length - 1}
                  onClick={() =>
                    setPageIdx((i) => Math.min(pages.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2 mono-kicker text-[11px] text-[#f3f5f8] disabled:opacity-35 hover:border-[#38e8ff]"
                >
                  <span>Next Page</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
