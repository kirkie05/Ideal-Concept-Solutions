"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useMotionPrefs } from "./MotionProvider";

const EQ_BARS = [
  { base: 14, peak: 34, accent: "#38e8ff" },
  { base: 22, peak: 44, accent: "#38e8ff" },
  { base: 28, peak: 52, accent: "#f3f5f8" },
  { base: 34, peak: 58, accent: "#38e8ff" },
  { base: 24, peak: 46, accent: "#8b5cf6" },
  { base: 18, peak: 38, accent: "#38e8ff" },
  { base: 12, peak: 28, accent: "#ff3b9a" },
];

export function CurtainPreloader() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const { effectiveReducedMotion, markPreloaderDone } = useMotionPrefs();

  const [visible, setVisible] = useState(!isAdmin);
  const [percent, setPercent] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (completedRef.current) return;

    if (isAdmin || effectiveReducedMotion) {
      completedRef.current = true;
      setVisible(false);
      markPreloaderDone();
      return;
    }

    const root = rootRef.current;
    if (!root) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      const cols = root.querySelectorAll<HTMLElement>("[data-preloader-col]");
      const hud = root.querySelector<HTMLElement>("[data-preloader-hud]");
      const brand = root.querySelector<HTMLElement>("[data-preloader-brand]");
      const kicker = root.querySelector<HTMLElement>("[data-preloader-kicker]");
      const barFill = root.querySelector<HTMLElement>("[data-preloader-progress]");
      const eqBars = root.querySelectorAll<HTMLElement>("[data-preloader-eq]");

      // Continuous DAW spectrum pulse while calibrating
      const eqTween = gsap.to(eqBars, {
        scaleY: () => gsap.utils.random(0.45, 1.35),
        duration: 0.24,
        stagger: { each: 0.04, repeat: -1, yoyo: true },
        ease: "sine.inOut",
        transformOrigin: "bottom center",
      });

      const counter = { value: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          eqTween.kill();
          completedRef.current = true;
          document.body.style.overflow = prevOverflow;
          setVisible(false);
        },
      });

      // Stage 1: Brand mark & kicker masked slide-in
      tl.fromTo(
        brand,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.48, ease: "power4.out" },
        0.04
      )
        .fromTo(
          kicker,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" },
          0.12
        )
        // Stage 2: Signal calibration counter 00% -> 100% + progress rail
        .to(
          counter,
          {
            value: 100,
            duration: 0.72,
            ease: "power2.inOut",
            onUpdate: () => {
              setPercent(Math.round(counter.value));
            },
          },
          0.08
        )
        .fromTo(
          barFill,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.72,
            ease: "power2.inOut",
            transformOrigin: "left center",
          },
          0.08
        )
        // Stage 3: Center HUD lifts and blurs out
        .to(
          hud,
          {
            y: -20,
            opacity: 0,
            filter: "blur(6px)",
            duration: 0.34,
            ease: "power3.in",
          },
          0.84
        )
        // Trigger hero entrance right as columns begin peeling upward
        .add(() => {
          markPreloaderDone();
        }, 0.94)
        // Stage 4: 4-column Kyma staggered vertical curtain lift
        .to(
          cols,
          {
            yPercent: -100,
            duration: 0.74,
            stagger: 0.065,
            ease: "power4.inOut",
          },
          0.92
        );
    }, root);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [isAdmin, effectiveReducedMotion, markPreloaderDone]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      data-testid="ics-preloader"
      aria-hidden="true"
      className="fixed inset-0 z-[120] pointer-events-auto select-none flex overflow-hidden"
    >
      {/* 4 Vertical Obsidian Columns aligned to persistent 4-bay hairline grid */}
      {[0, 1, 2, 3].map((col) => (
        <div
          key={col}
          data-preloader-col
          className="relative h-full w-1/4 bg-[#070a10] border-r border-white/[0.06] will-change-transform"
        >
          {/* Subtle channel index top-left of each bay */}
          <span className="absolute top-6 left-5 font-mono text-[10px] tracking-[0.14em] text-white/20 hidden sm:inline">
            CH 0{col + 1}
          </span>
          {/* Illuminated cyan hardware signal lip */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#38e8ff]/85 shadow-[0_0_20px_rgba(56,232,255,0.6)]" />
        </div>
      ))}

      {/* Centered DAW Boot HUD */}
      <div
        data-preloader-hud
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center"
      >
        {/* Live Animated 7-Bar Waveform Spectrum */}
        <div className="flex items-end gap-[5px] h-14">
          {EQ_BARS.map((bar, idx) => (
            <span
              key={idx}
              data-preloader-eq
              className="w-[4px] rounded-full will-change-transform"
              style={{
                height: `${bar.peak}px`,
                backgroundColor: bar.accent,
                boxShadow: `0 0 12px ${bar.accent}66`,
              }}
            />
          ))}
        </div>

        {/* Masked Brand Wordmark */}
        <div className="overflow-hidden">
          <div
            data-preloader-brand
            className="font-display font-extrabold text-4xl sm:text-5xl tracking-[-0.04em] text-[#f3f5f8]"
          >
            IDEAL CONCEPT <span className="text-[#38e8ff]">SOLUTIONS</span>
          </div>
        </div>

        <p
          data-preloader-kicker
          className="mono-kicker text-[11px] sm:text-xs text-[#9aa7ba] tracking-[0.18em]"
        >
          STUDIO THINKING · LIVE SOUND
        </p>

        {/* Calibration Signal Progress Bar + Live Percentage */}
        <div className="w-64 sm:w-80 space-y-2.5 pt-2">
          <div className="h-[2px] w-full bg-white/10 overflow-hidden">
            <div
              data-preloader-progress
              className="h-full w-full bg-[#38e8ff] shadow-[0_0_14px_rgba(56,232,255,0.85)] will-change-transform"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-[#6c7a8e]">
            <span>CALIBRATING SIGNAL</span>
            <span className="text-[#38e8ff] font-bold tabular-nums">
              {String(percent).padStart(2, "0")}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
