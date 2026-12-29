"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPrefs } from "./MotionProvider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Automatically applies GSAP ScrollTrigger load-on-scroll reveals to below-the-fold
 * sections, cards, articles, and ruled blocks across ALL public pages when not already
 * explicitly managed by Framer Motion (`[data-motion-managed="true"]`).
 */
export function ScrollSectionAnimator() {
  const pathname = usePathname();
  const { effectiveReducedMotion } = useMotionPrefs();

  useEffect(() => {
    if (pathname?.startsWith("/admin") || effectiveReducedMotion) return;

    const main = document.querySelector<HTMLElement>("main#main-content");
    if (!main) return;

    const ctx = gsap.context(() => {
      const sections = Array.from(
        main.querySelectorAll<HTMLElement>(":scope > section")
      );

      // Skip section 0 (hero) because SignalHeading + HeroReveal handle above-the-fold entrance
      sections.slice(1).forEach((section) => {
        if (section.closest("[data-motion-managed='true']")) return;

        // Collect direct meaningful content targets inside this section that aren't already motion-managed
        const candidates = Array.from(
          section.querySelectorAll<HTMLElement>(
            "article, .daw-chassis, dl > div, aside"
          )
        ).filter(
          (el) =>
            !el.hasAttribute("data-motion-managed") &&
            !el.closest("[data-motion-managed='true']") &&
            !el.querySelector("[data-motion-managed='true']")
        );

        if (candidates.length > 0) {
          gsap.fromTo(
            candidates,
            { y: 42, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.72,
              stagger: 0.085,
              ease: "power3.out",
              clearProps: "transform,opacity,visibility",
              scrollTrigger: {
                trigger: section,
                start: "top 86%",
                once: true,
              },
            }
          );
        } else if (!section.querySelector("[data-motion-managed='true']")) {
          // Animate the whole container if section has no motion-managed children at all
          const container =
            section.querySelector<HTMLElement>(".ics-container") || section;
          gsap.fromTo(
            container,
            { y: 38, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.74,
              ease: "power3.out",
              clearProps: "transform,opacity,visibility",
              scrollTrigger: {
                trigger: section,
                start: "top 88%",
                once: true,
              },
            }
          );
        }
      });

      // Also handle single-section public pages (Store, Projects, Contact, Events, Insights, Policies)
      if (sections.length === 1) {
        const single = sections[0];
        const belowFoldCards = Array.from(
          single.querySelectorAll<HTMLElement>(
            "article, .daw-chassis, aside, [data-scroll-auto]"
          )
        ).filter(
          (el) =>
            !el.hasAttribute("data-motion-managed") &&
            !el.closest("[data-motion-managed='true']") &&
            !el.querySelector("[data-motion-managed='true']")
        );

        belowFoldCards.forEach((el, idx) => {
          gsap.fromTo(
            el,
            { y: 40, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              delay: Math.min((idx % 3) * 0.07, 0.21),
              ease: "power3.out",
              clearProps: "transform,opacity,visibility",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                once: true,
              },
            }
          );
        });
      }
    }, main);

    // Refresh ScrollTrigger measurements once page transition enter finishes
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [pathname, effectiveReducedMotion]);

  return null;
}
