"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useMotionPrefs } from "./MotionProvider";

export function ScrollProgressRail() {
  const { effectiveReducedMotion } = useMotionPrefs();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (effectiveReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-[#38e8ff] via-[#8b5cf6] to-[#ff3b9a] opacity-90"
    />
  );
}
