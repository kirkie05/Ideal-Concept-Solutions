"use client";

import React from "react";
import Link from "next/link";
import { useMotionPrefs } from "./MotionProvider";

interface SlotRollLinkProps {
  href: string;
  label: string;
  onClick?: () => void;
  className?: string;
  cursor?: string;
  isCurrent?: boolean;
}

export function SlotRollLink({
  href,
  label,
  onClick,
  className = "",
  cursor = "OPEN",
  isCurrent = false,
}: SlotRollLinkProps) {
  const { effectiveReducedMotion } = useMotionPrefs();

  if (effectiveReducedMotion) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-current={isCurrent ? "page" : undefined}
        className={`inline-block transition-colors hover:text-[#38e8ff] ${
          isCurrent ? "text-[#38e8ff]" : ""
        } ${className}`}
      >
        {label}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      data-cursor={cursor}
      aria-current={isCurrent ? "page" : undefined}
      className={`group relative inline-flex overflow-hidden leading-[1.08] ${
        isCurrent ? "text-[#38e8ff]" : ""
      } ${className}`}
    >
      <span className="inline-flex">
        {label.split("").map((char, idx) => (
          <span
            key={idx}
            className="relative inline-block overflow-hidden"
            style={{
              height: "1.1em",
            }}
          >
            <span
              className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
              style={{ transitionDelay: `${Math.min(idx * 14, 180)}ms` }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
            <span
              aria-hidden="true"
              className="absolute left-0 top-full block text-[#38e8ff] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
              style={{ transitionDelay: `${Math.min(idx * 14, 180)}ms` }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          </span>
        ))}
      </span>
    </Link>
  );
}
