"use client";

import React from "react";
import { motion } from "framer-motion";
import { useMotionPrefs } from "./MotionProvider";

interface SignalHeadingProps {
  as?: "h1" | "h2" | "h3";
  kicker?: string;
  children: React.ReactNode;
  className?: string;
  accentWord?: string;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SignalHeading({
  as = "h2",
  kicker,
  children,
  className = "",
}: SignalHeadingProps) {
  const { effectiveReducedMotion, preloaderDone } = useMotionPrefs();

  const Tag = as;
  const headingClass =
    as === "h1"
      ? `display-hero ${className}`
      : as === "h2"
      ? `display-section ${className}`
      : `display-sub ${className}`;

  if (effectiveReducedMotion) {
    return (
      <div>
        {kicker && (
          <p className="mono-kicker text-[#38e8ff] mb-5 flex items-center gap-2">
            <span>{kicker}</span>
            <span
              className="inline-block w-1.5 h-3 bg-[#38e8ff]/80"
              aria-hidden="true"
            />
          </p>
        )}
        <Tag className={`${headingClass} text-[#f3f5f8]`}>{children}</Tag>
      </div>
    );
  }

  // Hero H1 syncs directly with CurtainPreloader lift so users never miss the entrance
  if (as === "h1") {
    return (
      <div>
        {kicker && (
          <div className="overflow-hidden mb-5">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={
                preloaderDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.55, delay: 0.04, ease: EDITORIAL_EASE }}
              className="mono-kicker text-[#38e8ff] flex items-center gap-2"
            >
              <span>{kicker}</span>
              <span
                className="inline-block w-1.5 h-3 bg-[#38e8ff] animate-pulse"
                aria-hidden="true"
              />
            </motion.p>
          </div>
        )}
        <div className="overflow-hidden pb-1">
          <motion.div
            initial={{ opacity: 0, y: 54, color: "#38e8ff" }}
            animate={
              preloaderDone
                ? { opacity: 1, y: 0, color: "#f3f5f8" }
                : { opacity: 0, y: 54, color: "#38e8ff" }
            }
            transition={{
              y: { duration: 0.78, delay: 0.08, ease: EDITORIAL_EASE },
              opacity: { duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE },
              color: { duration: 0.95, delay: 0.28, ease: EDITORIAL_EASE },
            }}
          >
            <Tag className={headingClass}>{children}</Tag>
          </motion.div>
        </div>
      </div>
    );
  }

  // Scroll-triggered section headings with Kyma masked rise + signature DAW cyan flash
  return (
    <div data-motion-managed="true">
      {kicker && (
        <div className="overflow-hidden mb-5">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            className="mono-kicker text-[#38e8ff] flex items-center gap-2"
          >
            <span>{kicker}</span>
            <span
              className="inline-block w-1.5 h-3 bg-[#38e8ff] animate-pulse"
              aria-hidden="true"
            />
          </motion.p>
        </div>
      )}
      <div className="overflow-hidden pb-1">
        <motion.div
          initial={{ opacity: 0, y: 56, color: "#38e8ff" }}
          whileInView={{ opacity: 1, y: 0, color: "#f3f5f8" }}
          viewport={{ once: true, amount: 0.18, margin: "0px 0px -60px 0px" }}
          transition={{
            y: { type: "spring", stiffness: 380, damping: 46, mass: 1 },
            opacity: { duration: 0.48, ease: EDITORIAL_EASE },
            color: { duration: 1.0, delay: 0.2, ease: EDITORIAL_EASE },
          }}
        >
          <Tag className={headingClass}>{children}</Tag>
        </motion.div>
      </div>
    </div>
  );
}
