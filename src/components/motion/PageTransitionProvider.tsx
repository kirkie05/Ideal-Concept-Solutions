"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { TransitionRouter } from "next-transition-router";
import gsap from "gsap";
import { useMotionPrefs } from "./MotionProvider";

function formatRouteLabel(href?: string): { code: string; label: string } {
  if (!href) return { code: "CH 00", label: "IDEAL CONCEPT SOLUTIONS" };

  let pathname = href;
  try {
    const parsed = new URL(href, "http://localhost");
    pathname = parsed.pathname;
  } catch {
    pathname = href.split("?")[0].split("#")[0];
  }

  const normalized = pathname.replace(/\/+$/, "") || "/";

  const exactMap: Record<string, { code: string; label: string }> = {
    "/": { code: "CH 01", label: "HOME · THE SIGNAL" },
    "/services": { code: "CH 02", label: "PROFESSIONAL SERVICES" },
    "/studio-grade-1": { code: "CH 03", label: "STUDIO GRADE 1" },
    "/store": { code: "CH 04", label: "PUBLICATIONS & STORE" },
    "/training": { code: "CH 05", label: "TRAINING & EDUCATION" },
    "/projects": { code: "CH 06", label: "SELECTED WORK" },
    "/about": { code: "CH 07", label: "ABOUT ICS" },
    "/about/david-joshua-owulo": { code: "CH 07", label: "DAVID JOSHUA OWULO" },
    "/insights": { code: "CH 08", label: "INSIGHTS & ARTICLES" },
    "/partnerships": { code: "CH 09", label: "PARTNERSHIPS" },
    "/events": { code: "CH 10", label: "EVENTS & SESSIONS" },
    "/contact": { code: "CH 11", label: "START A CONVERSATION" },
    "/privacy": { code: "DOC", label: "PRIVACY POLICY" },
    "/terms": { code: "DOC", label: "TERMS OF USE" },
    "/purchase-terms": { code: "DOC", label: "PURCHASE TERMS" },
  };

  if (exactMap[normalized]) {
    return exactMap[normalized];
  }

  const segments = normalized.split("/").filter(Boolean);
  const last = segments[segments.length - 1] || "ROUTE";
  const pretty = last
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .toUpperCase();

  const prefix = segments[0]?.toUpperCase() || "ROUTE";
  return { code: prefix, label: pretty };
}

function isBypassPath(path?: string): boolean {
  if (!path) return false;
  let pathname = path;
  try {
    pathname = new URL(path, "http://localhost").pathname;
  } catch {
    pathname = path.split("?")[0];
  }
  return pathname.startsWith("/admin") || pathname.startsWith("/api");
}

export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { effectiveReducedMotion, scrollToTop } = useMotionPrefs();

  const overlayRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLParagraphElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const isCoveringRef = useRef(false);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFailsafe = useCallback(() => {
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const resetOverlayImmediately = useCallback(() => {
    clearFailsafe();
    isCoveringRef.current = false;
    const overlay = overlayRef.current;
    const progress = progressRef.current;
    if (overlay) {
      overlay.setAttribute("data-transition-state", "idle");
      const cols = overlay.querySelectorAll<HTMLElement>("[data-tr-col]");
      const badge = overlay.querySelector<HTMLElement>("[data-tr-badge]");
      const bars = overlay.querySelectorAll<HTMLElement>("[data-tr-bar]");
      gsap.killTweensOf(
        [overlay, ...Array.from(cols), badge, ...Array.from(bars)].filter(
          Boolean
        )
      );
      gsap.set(overlay, { autoAlpha: 0, pointerEvents: "none" });
      gsap.set(cols, { yPercent: 100 });
      if (badge) gsap.set(badge, { opacity: 0, y: 14 });
    }
    if (progress) {
      gsap.killTweensOf(progress);
      gsap.set(progress, { scaleX: 0, opacity: 0 });
    }
    const main = document.querySelector<HTMLElement>("main");
    if (main) {
      gsap.killTweensOf(main);
      gsap.set(main, { clearProps: "transform,opacity" });
    }
  }, [clearFailsafe]);

  // Initialize hidden GSAP state once on mount (zero React inline style conflicts)
  useEffect(() => {
    resetOverlayImmediately();
    return () => clearFailsafe();
  }, [resetOverlayImmediately, clearFailsafe]);

  const handleLeave = useCallback(
    (next: () => void, from?: string, to?: string) => {
      if (effectiveReducedMotion || isBypassPath(from) || isBypassPath(to)) {
        isCoveringRef.current = false;
        next();
        return;
      }

      const overlay = overlayRef.current;
      const progress = progressRef.current;
      if (!overlay) {
        next();
        return;
      }

      clearFailsafe();
      isCoveringRef.current = true;

      // Update routing text and state attribute directly via DOM refs to avoid mid-tween React re-renders
      const meta = formatRouteLabel(to);
      if (codeRef.current) {
        codeRef.current.textContent = `ROUTING SIGNAL · ${meta.code}`;
      }
      if (labelRef.current) {
        labelRef.current.textContent = meta.label;
      }
      overlay.setAttribute("data-transition-state", "leaving");

      const cols = overlay.querySelectorAll<HTMLElement>("[data-tr-col]");
      const badge = overlay.querySelector<HTMLElement>("[data-tr-badge]");
      const bars = overlay.querySelectorAll<HTMLElement>("[data-tr-bar]");
      const main = document.querySelector<HTMLElement>("main");

      gsap.killTweensOf(
        [
          overlay,
          progress,
          ...Array.from(cols),
          badge,
          ...Array.from(bars),
          main,
        ].filter(Boolean)
      );

      gsap.set(overlay, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(cols, { yPercent: 100 });
      if (badge) gsap.set(badge, { opacity: 0, y: 18 });
      if (progress) {
        gsap.set(progress, {
          opacity: 1,
          scaleX: 0,
          transformOrigin: "left center",
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          next();
        },
      });

      // Top DAW cyan signal progress sweep
      if (progress) {
        tl.to(
          progress,
          {
            scaleX: 0.72,
            duration: 0.45,
            ease: "power3.out",
          },
          0
        );
      }

      // Subtle outgoing page recession
      if (main) {
        tl.to(
          main,
          {
            y: -22,
            opacity: 0.35,
            duration: 0.34,
            ease: "power2.in",
          },
          0
        );
      }

      // 4-column Kyma staggered shutter sweep UP from bottom to cover viewport
      tl.to(
        cols,
        {
          yPercent: 0,
          duration: 0.44,
          stagger: 0.045,
          ease: "power4.inOut",
        },
        0
      );

      // Center routing readout appears cleanly over the solid obsidian columns
      if (badge) {
        tl.to(
          badge,
          {
            opacity: 1,
            y: 0,
            duration: 0.26,
            ease: "power3.out",
          },
          0.22
        );
      }

      // Animated 5-bar signal waveform
      let eqTween: gsap.core.Tween | null = null;
      if (bars.length > 0) {
        eqTween = gsap.to(bars, {
          scaleY: () => gsap.utils.random(0.4, 1.35),
          duration: 0.22,
          stagger: { each: 0.04, repeat: -1, yoyo: true },
          ease: "sine.inOut",
          transformOrigin: "bottom center",
        });
      }

      // Safety failsafe if navigation fails or is interrupted
      failsafeTimerRef.current = setTimeout(() => {
        if (isCoveringRef.current) {
          eqTween?.kill();
          resetOverlayImmediately();
        }
      }, 4500);

      return () => {
        tl.kill();
        eqTween?.kill();
      };
    },
    [effectiveReducedMotion, clearFailsafe, resetOverlayImmediately]
  );

  const handleEnter = useCallback(
    (next: () => void) => {
      clearFailsafe();

      if (!isCoveringRef.current || effectiveReducedMotion) {
        resetOverlayImmediately();
        next();
        return;
      }

      const overlay = overlayRef.current;
      const progress = progressRef.current;
      if (!overlay) {
        isCoveringRef.current = false;
        next();
        return;
      }

      overlay.setAttribute("data-transition-state", "entering");

      // Scroll new page cleanly to top (unless landing on an explicit hash anchor)
      if (!window.location.hash) {
        scrollToTop();
      }

      const cols = overlay.querySelectorAll<HTMLElement>("[data-tr-col]");
      const badge = overlay.querySelector<HTMLElement>("[data-tr-badge]");
      const bars = overlay.querySelectorAll<HTMLElement>("[data-tr-bar]");
      const main = document.querySelector<HTMLElement>("main");

      gsap.killTweensOf(
        [
          progress,
          ...Array.from(cols),
          badge,
          ...Array.from(bars),
          main,
        ].filter(Boolean)
      );

      // Ensure columns start firmly covering the screen before peeling upward
      gsap.set(overlay, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(cols, { yPercent: 0 });

      const tl = gsap.timeline({
        onComplete: () => {
          isCoveringRef.current = false;
          overlay.setAttribute("data-transition-state", "idle");
          gsap.set(overlay, { autoAlpha: 0, pointerEvents: "none" });
          gsap.set(cols, { yPercent: 100 });
          if (main) gsap.set(main, { clearProps: "transform,opacity" });
          next();
        },
      });

      // Top signal rail completes 72% -> 100% and fades
      if (progress) {
        tl.to(
          progress,
          {
            scaleX: 1,
            duration: 0.34,
            ease: "power3.out",
          },
          0
        ).to(
          progress,
          {
            opacity: 0,
            duration: 0.25,
            ease: "power2.out",
          },
          0.34
        );
      }

      // Routing HUD lifts & fades
      if (badge) {
        tl.to(
          badge,
          {
            opacity: 0,
            y: -16,
            duration: 0.22,
            ease: "power2.in",
          },
          0.02
        );
      }

      // 4-column shutters sweep UP and OUT, revealing new page left-to-right
      tl.to(
        cols,
        {
          yPercent: -100,
          duration: 0.6,
          stagger: 0.05,
          ease: "power4.inOut",
        },
        0.08
      );

      // Incoming page rises crisply into place behind lifting shutters
      if (main) {
        tl.fromTo(
          main,
          { y: 28, opacity: 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.56,
            ease: "power3.out",
          },
          0.16
        );
      }

      return () => {
        tl.kill();
      };
    },
    [effectiveReducedMotion, clearFailsafe, resetOverlayImmediately, scrollToTop]
  );

  return (
    <TransitionRouter auto leave={handleLeave} enter={handleEnter}>
      {/* Top DAW Cyan Route Progress Rail */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[130] h-[2px] bg-[#38e8ff] shadow-[0_0_16px_rgba(56,232,255,0.9)] opacity-0 will-change-transform"
      />

      {/* 4-Column Staggered DAW Route Transition Curtain */}
      <div
        ref={overlayRef}
        data-testid="ics-page-transition"
        data-transition-state="idle"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[110] flex overflow-hidden select-none opacity-0 invisible"
      >
        {[0, 1, 2, 3].map((col) => (
          <div
            key={col}
            data-tr-col
            className="relative h-full w-1/4 bg-[#070a10] border-r border-white/[0.06] will-change-transform"
          >
            {/* Leading cyan edge on top and trailing cyan edge on bottom */}
            <div className="absolute inset-x-0 top-0 h-[2px] bg-[#38e8ff]/90 shadow-[0_0_18px_rgba(56,232,255,0.75)]" />
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#38e8ff]/65 shadow-[0_0_16px_rgba(56,232,255,0.45)]" />
          </div>
        ))}

        {/* Centered DAW Signal Routing Readout */}
        <div
          data-tr-badge
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center opacity-0"
        >
          <div className="flex items-end gap-[4px] h-8">
            {["#38e8ff", "#38e8ff", "#f3f5f8", "#8b5cf6", "#38e8ff"].map(
              (color, idx) => (
                <span
                  key={idx}
                  data-tr-bar
                  className="w-[3px] rounded-full will-change-transform"
                  style={{
                    height: `${16 + (idx % 3) * 8}px`,
                    backgroundColor: color,
                  }}
                />
              )
            )}
          </div>
          <p
            ref={codeRef}
            className="mono-kicker text-[11px] tracking-[0.18em] text-[#38e8ff]"
          >
            ROUTING SIGNAL
          </p>
          <p
            ref={labelRef}
            className="font-display font-extrabold text-2xl sm:text-4xl tracking-[-0.03em] text-[#f3f5f8]"
          >
            IDEAL CONCEPT SOLUTIONS
          </p>
        </div>
      </div>

      {children}
    </TransitionRouter>
  );
}
