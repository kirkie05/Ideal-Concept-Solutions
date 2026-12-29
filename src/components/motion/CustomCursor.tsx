"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMotionPrefs } from "./MotionProvider";

export function CustomCursor() {
  const pathname = usePathname();
  const { effectiveReducedMotion, cursorText } = useMotionPrefs();
  const isAdmin = pathname?.startsWith("/admin");

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPointerHover, setIsPointerHover] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const springX = useSpring(mouseX, { stiffness: 520, damping: 42, mass: 0.45 });
  const springY = useSpring(mouseY, { stiffness: 520, damping: 42, mass: 0.45 });

  useEffect(() => {
    if (isAdmin || effectiveReducedMotion) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia("(pointer: fine)");
    setEnabled(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [isAdmin, effectiveReducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest("[data-cursor]") as HTMLElement | null;
      if (cursorEl) {
        setHoverLabel(cursorEl.getAttribute("data-cursor"));
        setIsPointerHover(true);
        return;
      }

      const interactive = target?.closest("a, button, [role='slider'], [role='tab']");
      setHoverLabel(null);
      setIsPointerHover(Boolean(interactive));
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  const activeLabel = cursorText || hoverLabel;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block"
      style={{
        x: springX,
        y: springY,
      }}
    >
      {activeLabel ? (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
          className="-translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full border border-[#38e8ff]/70 bg-[#070a0f]/95 px-3 py-1 text-[10px] font-mono font-bold tracking-[0.12em] text-[#38e8ff] uppercase shadow-[0_0_24px_rgba(56,232,255,0.3)] backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#38e8ff]" />
          {activeLabel}
        </motion.div>
      ) : (
        <motion.div
          animate={{
            width: isPointerHover ? 34 : 14,
            height: isPointerHover ? 34 : 14,
            borderColor: isPointerHover
              ? "rgba(56, 232, 255, 0.9)"
              : "rgba(56, 232, 255, 0.55)",
            backgroundColor: isPointerHover
              ? "rgba(56, 232, 255, 0.08)"
              : "rgba(56, 232, 255, 0.18)",
          }}
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
          className="-translate-x-1/2 -translate-y-1/2 rounded-full border"
        />
      )}
    </motion.div>
  );
}
