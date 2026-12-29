"use client";

import React from "react";
import { motion } from "framer-motion";
import { useMotionPrefs } from "./MotionProvider";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  direction?: "up" | "left" | "right" | "scale";
}

/**
 * Scroll-triggered editorial reveal block matching Kyma's crisp rise + de-blur cadence.
 */
export function RevealBlock({
  children,
  className = "",
  delay = 0,
  y = 44,
  direction = "up",
}: RevealBlockProps) {
  const { effectiveReducedMotion } = useMotionPrefs();

  if (effectiveReducedMotion) {
    return (
      <div data-motion-managed="true" className={className}>
        {children}
      </div>
    );
  }

  const initialOffset =
    direction === "left"
      ? { opacity: 0, x: -36, y: 0, scale: 1, filter: "blur(5px)" }
      : direction === "right"
      ? { opacity: 0, x: 36, y: 0, scale: 1, filter: "blur(5px)" }
      : direction === "scale"
      ? { opacity: 0, x: 0, y: 28, scale: 0.95, filter: "blur(6px)" }
      : { opacity: 0, x: 0, y, scale: 0.985, filter: "blur(5px)" };

  return (
    <motion.div
      data-motion-managed="true"
      data-scroll-reveal="block"
      initial={initialOffset}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -60px 0px" }}
      transition={{
        duration: 0.74,
        delay,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface HeroRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Synchronizes hero copy, CTAs, and console modules with the CurtainPreloader lift.
 */
export function HeroReveal({
  children,
  className = "",
  delay = 0.12,
  y = 32,
}: HeroRevealProps) {
  const { effectiveReducedMotion, preloaderDone } = useMotionPrefs();

  if (effectiveReducedMotion) {
    return (
      <div data-motion-managed="true" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-motion-managed="true"
      initial={{ opacity: 0, y, filter: "blur(4px)" }}
      animate={
        preloaderDone
          ? { opacity: 1, y: 0, filter: "blur(0px)" }
          : { opacity: 0, y, filter: "blur(4px)" }
      }
      transition={{
        duration: 0.76,
        delay,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.09,
  delay = 0.04,
}: StaggerGroupProps) {
  const { effectiveReducedMotion } = useMotionPrefs();

  if (effectiveReducedMotion) {
    return (
      <div data-motion-managed="true" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-motion-managed="true"
      data-scroll-reveal="group"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08, margin: "0px 0px -50px 0px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { effectiveReducedMotion } = useMotionPrefs();

  if (effectiveReducedMotion) {
    return (
      <div data-motion-managed="true" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      data-motion-managed="true"
      data-scroll-reveal="item"
      variants={{
        hidden: { opacity: 0, y: 38, filter: "blur(4px)" },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: {
            duration: 0.66,
            ease: EDITORIAL_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
