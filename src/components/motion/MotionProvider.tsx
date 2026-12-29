"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface MotionContextValue {
  simpleView: boolean;
  setSimpleView: (value: boolean) => void;
  toggleSimpleView: () => void;
  reduceMotion: boolean;
  setReduceMotion: (value: boolean) => void;
  toggleReduceMotion: () => void;
  effectiveReducedMotion: boolean;
  cursorText: string | null;
  setCursorText: (text: string | null) => void;
  preloaderDone: boolean;
  markPreloaderDone: () => void;
  scrollToTop: () => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  const [simpleView, setSimpleViewState] = useState(false);
  const [reduceMotion, setReduceMotionState] = useState(false);
  const [osReducedMotion, setOsReducedMotion] = useState(false);
  const [cursorText, setCursorText] = useState<string | null>(null);
  const [preloaderDone, setPreloaderDone] = useState(Boolean(isAdmin));

  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    try {
      const savedSimple = localStorage.getItem("ics_simple_view");
      if (savedSimple === "true") setSimpleViewState(true);
      const savedMotion = localStorage.getItem("ics_reduce_motion");
      if (savedMotion === "true") setReduceMotionState(true);
    } catch {
      // ignore storage errors
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOsReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const setSimpleView = useCallback((value: boolean) => {
    setSimpleViewState(value);
    try {
      localStorage.setItem("ics_simple_view", String(value));
    } catch {
      // ignore
    }
  }, []);

  const toggleSimpleView = useCallback(() => {
    setSimpleViewState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("ics_simple_view", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setReduceMotion = useCallback((value: boolean) => {
    setReduceMotionState(value);
    try {
      localStorage.setItem("ics_reduce_motion", String(value));
    } catch {
      // ignore
    }
  }, []);

  const toggleReduceMotion = useCallback(() => {
    setReduceMotionState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("ics_reduce_motion", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const markPreloaderDone = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const effectiveReducedMotion = simpleView || reduceMotion || osReducedMotion;

  useEffect(() => {
    if (isAdmin || effectiveReducedMotion) {
      setPreloaderDone(true);
    }
  }, [isAdmin, effectiveReducedMotion]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("simple-view", simpleView);
    html.classList.toggle("reduce-motion", effectiveReducedMotion);
  }, [simpleView, effectiveReducedMotion]);

  // Lenis smooth scroll on public pages only when motion is enabled
  useEffect(() => {
    if (isAdmin || effectiveReducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAdmin, effectiveReducedMotion]);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  // Reset custom cursor label on route change
  useEffect(() => {
    setCursorText(null);
  }, [pathname]);

  const value = useMemo(
    () => ({
      simpleView,
      setSimpleView,
      toggleSimpleView,
      reduceMotion,
      setReduceMotion,
      toggleReduceMotion,
      effectiveReducedMotion,
      cursorText,
      setCursorText,
      preloaderDone,
      markPreloaderDone,
      scrollToTop,
    }),
    [
      simpleView,
      setSimpleView,
      toggleSimpleView,
      reduceMotion,
      setReduceMotion,
      toggleReduceMotion,
      effectiveReducedMotion,
      cursorText,
      preloaderDone,
      markPreloaderDone,
      scrollToTop,
    ]
  );

  return (
    <MotionConfig reducedMotion={effectiveReducedMotion ? "always" : "user"}>
      <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
    </MotionConfig>
  );
}

export function useMotionPrefs() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error("useMotionPrefs must be used inside MotionProvider");
  }
  return ctx;
}
