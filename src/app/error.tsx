"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#06080b] text-[#f3f5f8] flex items-center">
      <div className="ics-container max-w-3xl space-y-6">
        <p className="mono-kicker text-[#ff3b9a]">500 / SIGNAL INTERRUPTED</p>
        <h1 className="display-section text-[#f3f5f8]">
          We could not load this page.
        </h1>
        <p className="text-lg text-[#9aa7ba]">
          Please try again. If the problem continues, contact us for help.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="daw-cta-primary"
          >
            <RotateCcw className="h-4 w-4 text-[#38e8ff]" />
            <span>Try Again</span>
          </button>
          <Link href="/contact" className="daw-cta-secondary">
            <span>Contact Us</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
