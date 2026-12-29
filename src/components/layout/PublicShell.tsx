import React from "react";
import { GridBackdrop } from "./GridBackdrop";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { ScrollSectionAnimator } from "@/components/motion/ScrollSectionAnimator";

interface PublicShellProps {
  children: React.ReactNode;
  showLearningList?: boolean;
}

export function PublicShell({
  children,
  showLearningList = true,
}: PublicShellProps) {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#06080b] text-[#f3f5f8]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:bg-[#38e8ff] focus:px-4 focus:py-2 focus:text-[#05070a] focus:font-mono focus:text-xs focus:font-bold"
      >
        Skip to content
      </a>
      <GridBackdrop />
      <SiteHeader />
      <ScrollSectionAnimator />
      <main id="main-content" className="relative z-10 flex-1 pt-[72px]">
        {children}
      </main>
      <SiteFooter showLearningList={showLearningList} />
    </div>
  );
}
