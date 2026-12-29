"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useSpring, useTransform } from "framer-motion";
import { useMotionPrefs } from "./MotionProvider";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ScrollCounterProps {
  value: number;
  start?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Counts a numeric figure up smoothly once scrolled into the viewport.
 */
export function ScrollCounter({
  value,
  start = 0,
  prefix = "",
  suffix = "",
  durationMs = 1150,
  className = "",
}: ScrollCounterProps) {
  const { effectiveReducedMotion } = useMotionPrefs();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -60px 0px" });
  const [display, setDisplay] = useState(effectiveReducedMotion ? value : start);

  useEffect(() => {
    if (effectiveReducedMotion) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Expo ease-out for crisp studio readout settling
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = Math.round(start + (value - start) * eased);
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, start, durationMs, effectiveReducedMotion]);

  return (
    <span ref={ref} data-motion-managed="true" className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

interface ScrollRuleProps {
  className?: string;
  accent?: boolean;
}

/**
 * Hairline horizontal divider that draws from left to right on scroll.
 */
export function ScrollRule({ className = "", accent = false }: ScrollRuleProps) {
  const { effectiveReducedMotion } = useMotionPrefs();

  if (effectiveReducedMotion) {
    return (
      <div
        aria-hidden="true"
        data-motion-managed="true"
        className={`h-[1px] w-full ${
          accent ? "bg-[#38e8ff]/40" : "bg-white/[0.08]"
        } ${className}`}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      data-motion-managed="true"
      initial={{ scaleX: 0, opacity: 0.3 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
      style={{ transformOrigin: "left center" }}
      className={`h-[1px] w-full ${
        accent
          ? "bg-gradient-to-r from-[#38e8ff] via-[#38e8ff]/40 to-transparent"
          : "bg-white/[0.1]"
      } ${className}`}
    />
  );
}

interface ScrollSpectrumProps {
  bars?: number;
  variant?: "gradient" | "solid";
  accent?: string;
  seedOffset?: number;
  className?: string;
}

/**
 * DAW audio-spectrum bars that rise in a wave from the baseline when scrolled into view.
 */
export function ScrollSpectrum({
  bars = 36,
  variant = "gradient",
  accent = "#38e8ff",
  seedOffset = 0,
  className = "w-full h-44",
}: ScrollSpectrumProps) {
  const { effectiveReducedMotion } = useMotionPrefs();
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -60px 0px" });
  const gradId = `icsSpec-${seedOffset}-${bars}`;

  return (
    <svg
      ref={ref}
      viewBox="0 0 400 180"
      className={className}
      aria-hidden="true"
      data-motion-managed="true"
    >
      {variant === "gradient" && (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff3b9a" />
            <stop offset="45%" stopColor="#38e8ff" />
            <stop offset="78%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
      )}
      {Array.from({ length: bars }).map((_, i) => {
        const h =
          variant === "gradient"
            ? 24 +
              Math.round(
                Math.abs(Math.sin(i * 0.37) * 76 + Math.cos(i * 0.19) * 32)
              )
            : 18 +
              Math.round(
                Math.abs(
                  Math.sin((i + seedOffset * 9) * 0.45) * 84 +
                    Math.cos(i * 0.2) * 30
                )
              );

        const step = 376 / bars;
        const barW = Math.max(3.2, step * 0.52);
        const x = 12 + i * step;
        const y = variant === "gradient" ? 156 - h : 90 - h / 2;

        return (
          <motion.rect
            key={i}
            x={x}
            y={y}
            width={barW}
            height={h}
            rx="2"
            fill={variant === "gradient" ? `url(#${gradId})` : accent}
            opacity={variant === "gradient" ? 0.84 : 0.35 + (i % 5) * 0.13}
            initial={effectiveReducedMotion ? false : { scaleY: 0.08, opacity: 0 }}
            animate={
              effectiveReducedMotion || inView
                ? {
                    scaleY: 1,
                    opacity:
                      variant === "gradient" ? 0.84 : 0.35 + (i % 5) * 0.13,
                  }
                : { scaleY: 0.08, opacity: 0 }
            }
            transition={{
              duration: 0.65,
              delay: effectiveReducedMotion ? 0 : i * 0.016,
              ease: EDITORIAL_EASE,
            }}
            style={{
              transformOrigin:
                variant === "gradient" ? `${x + barW / 2}px 156px` : `${x + barW / 2}px 90px`,
            }}
          />
        );
      })}
      {variant === "gradient" && (
        <line
          x1="8"
          y1="162"
          x2="392"
          y2="162"
          stroke="rgba(255,255,255,0.12)"
        />
      )}
    </svg>
  );
}

interface ScrollParallaxProps {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}

/**
 * Smooth continuous scroll-linked vertical parallax.
 */
export function ScrollParallax({
  children,
  offset = 32,
  className = "",
}: ScrollParallaxProps) {
  const { effectiveReducedMotion } = useMotionPrefs();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 30, mass: 0.4 });

  if (effectiveReducedMotion) {
    return (
      <div data-motion-managed="true" className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} data-motion-managed="true" className={className}>
      <motion.div style={{ y: smoothY }}>{children}</motion.div>
    </div>
  );
}
