"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useMotionPrefs } from "@/components/motion/MotionProvider";
import { SlotRollLink } from "@/components/motion/SlotRollLink";
import { ScrollProgressRail } from "@/components/motion/ScrollProgressRail";

const COMPANY_LINKS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Studio Grade 1", href: "/studio-grade-1" },
  { label: "Projects", href: "/projects" },
  { label: "About Us", href: "/about" },
  { label: "Meet David Joshua Owulo", href: "/about/david-joshua-owulo" },
];

const LEARN_LINKS = [
  { label: "Store", href: "/store" },
  { label: "Training", href: "/training" },
  { label: "Insights", href: "/insights" },
  { label: "Events", href: "/events" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const {
    simpleView,
    toggleSimpleView,
    reduceMotion,
    toggleReduceMotion,
    effectiveReducedMotion,
  } = useMotionPrefs();

  const [menuOpen, setMenuOpen] = useState(false);
  const [lagosTime, setLagosTime] = useState("--:--");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  // Live ticking Lagos WAT clock
  useEffect(() => {
    const formatTime = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Lagos",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(now);
        setLagosTime(formatted);
      } catch {
        setLagosTime("--:--");
      }
    };
    formatTime();
    const interval = setInterval(formatTime, 15000);
    return () => clearInterval(interval);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Body scroll lock, Escape handler, and focus management (FR-01)
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setTimeout(() => menuButtonRef.current?.focus(), 20);
        return;
      }
      if (e.key === "Tab" && menuPanelRef.current) {
        const focusables = menuPanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleCloseMenu = () => {
    setMenuOpen(false);
    setTimeout(() => menuButtonRef.current?.focus(), 20);
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#06080b]/85 backdrop-blur-md">
        <div className="ics-container h-[72px] flex items-center justify-between gap-4">
          {/* Brand Mark */}
          <div className="flex items-center gap-5 shrink-0">
            <Link
              href="/"
              aria-label="Ideal Concept Solutions Home"
              data-cursor="HOME"
              className="flex items-center gap-3 group whitespace-nowrap"
            >
              <span
                className="flex items-end gap-[2.5px] h-5"
                aria-hidden="true"
              >
                <span className="w-[2.5px] h-2.5 bg-[#38e8ff]/70 rounded-full transition-all group-hover:h-4" />
                <span className="w-[2.5px] h-4 bg-[#38e8ff] rounded-full transition-all group-hover:h-5" />
                <span className="w-[2.5px] h-5 bg-[#f3f5f8] rounded-full" />
                <span className="w-[2.5px] h-3.5 bg-[#38e8ff] rounded-full transition-all group-hover:h-4.5" />
                <span className="w-[2.5px] h-2 bg-[#38e8ff]/70 rounded-full transition-all group-hover:h-3" />
              </span>
              <span className="font-display font-extrabold text-lg tracking-[-0.04em] text-[#f3f5f8]">
                ICS
              </span>
            </Link>

            <span className="hidden 2xl:inline-block h-4 w-[1px] bg-white/15" />
            <span className="hidden 2xl:inline-block mono-kicker text-[11px] text-[#9aa7ba] whitespace-nowrap">
              AUDIO / SYSTEMS / EDUCATION
            </span>
          </div>

          {/* Center: Desktop Quick Nav */}
          <nav
            aria-label="Primary quick links"
            className="hidden lg:flex items-center gap-7 whitespace-nowrap"
          >
            {[
              { label: "Services", href: "/services" },
              { label: "Studio Grade 1", href: "/studio-grade-1" },
              { label: "Store", href: "/store" },
              { label: "Projects", href: "/projects" },
            ].map((item) => {
              const active =
                pathname === item.href ||
                pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-cursor="OPEN"
                  aria-current={active ? "page" : undefined}
                  className={`relative py-2 mono-kicker text-[11px] whitespace-nowrap transition-colors ${
                    active
                      ? "text-[#38e8ff]"
                      : "text-[#9aa7ba] hover:text-[#f3f5f8]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="ics-nav-active-bar"
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 38,
                      }}
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#38e8ff] shadow-[0_0_10px_rgba(56,232,255,0.8)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Live Lagos Clock + Discuss CTA + Kyma Menu Pill */}
          <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
            <div className="hidden xl:flex items-center gap-2 mono-kicker text-[11px] text-[#9aa7ba] pr-2 whitespace-nowrap">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38e8ff]" />
              <span>LAGOS / NG</span>
              <time className="text-[#f3f5f8]">{lagosTime} WAT</time>
            </div>

            <Link
              href="/contact"
              data-cursor="ENQUIRE"
              className="hidden md:inline-flex items-center gap-2 border border-[#38e8ff]/45 bg-[#101621] px-4 py-2 mono-kicker text-[11px] text-[#f3f5f8] hover:border-[#38e8ff] hover:text-[#38e8ff] transition-colors whitespace-nowrap"
            >
              <span>Discuss Your Project</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#38e8ff] shrink-0" />
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="ics-fullscreen-menu"
              data-cursor={menuOpen ? "CLOSE" : "MENU"}
              className="inline-flex items-center gap-3 border border-white/15 bg-[#0e1219] px-4 py-2 mono-kicker text-[11px] text-[#f3f5f8] hover:border-[#38e8ff] transition-colors whitespace-nowrap"
            >
              <span className="flex flex-col gap-[4px] w-4" aria-hidden="true">
                <span
                  className={`block h-[1.5px] w-full bg-[#38e8ff] transition-transform duration-200 ${
                    menuOpen ? "translate-y-[5.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-[#f3f5f8] transition-opacity duration-200 ${
                    menuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-[#38e8ff] transition-transform duration-200 ${
                    menuOpen ? "-translate-y-[5.5px] -rotate-45" : ""
                  }`}
                />
              </span>
              <span>{menuOpen ? "Close Menu" : "Menu"}</span>
            </button>
          </div>
        </div>
        <ScrollProgressRail />
      </header>

      {/* Kyma 4-Column Staggered Full-Screen Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="ics-fullscreen-menu"
            id="ics-fullscreen-menu"
            ref={menuPanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Explore Ideal Concept Solutions"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: effectiveReducedMotion ? 0.1 : 0.3 }}
            className="fixed inset-0 z-[60] flex flex-col overflow-y-auto"
          >
            {/* 4-column curtain backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 flex"
            >
              {[0, 1, 2, 3].map((col) => (
                <motion.div
                  key={col}
                  initial={
                    effectiveReducedMotion ? { y: "0%" } : { y: "-100%" }
                  }
                  animate={{ y: "0%" }}
                  exit={effectiveReducedMotion ? { opacity: 0 } : { y: "-100%" }}
                  transition={{
                    duration: effectiveReducedMotion ? 0.1 : 0.34,
                    delay: effectiveReducedMotion ? 0 : col * 0.04,
                    ease: [0.76, 0, 0.24, 1],
                  }}
                  className="h-full w-1/4 bg-[#090c12] border-r border-white/[0.06]"
                />
              ))}
            </div>

            {/* Foreground Menu Content */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, delay: effectiveReducedMotion ? 0 : 0.16 }}
              className="relative z-10 flex min-h-full flex-col justify-between"
            >
              {/* Top Row inside Drawer */}
              <div className="border-b border-white/[0.08]">
                <div className="ics-container h-[72px] flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="font-display font-extrabold text-lg text-[#f3f5f8]">
                      ICS
                    </span>
                    <span className="mono-kicker text-[11px] text-[#38e8ff]">
                      EXPLORE IDEAL CONCEPT SOLUTIONS
                    </span>
                  </div>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={handleCloseMenu}
                    data-cursor="CLOSE"
                    className="inline-flex items-center gap-2 border border-[#38e8ff]/60 bg-[#101621] px-4 py-2 mono-kicker text-[11px] text-[#f3f5f8] hover:border-[#38e8ff]"
                  >
                    <span>Close Menu</span>
                    <span className="text-[#38e8ff]" aria-hidden="true">
                      ✕
                    </span>
                  </button>
                </div>
              </div>

              {/* Main 3-Column Navigation Grid */}
              <div className="ics-container py-12 lg:py-16 flex-1 flex items-center">
                <div className="grid w-full grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
                  {/* Column 1: Featured Learning Panel (Kyma Left Feature Card) */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-8 border border-white/[0.08] bg-[#0e131c] p-8">
                    <div className="space-y-4">
                      <p className="mono-kicker text-[#38e8ff]">
                        [FEATURED RESOURCES]
                      </p>
                      <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-[-0.03em] text-[#f3f5f8] leading-tight">
                        Take the learning beyond the console.
                      </h2>
                      <p className="text-sm text-[#9aa7ba] leading-relaxed">
                        Explore practical publications and training for more
                        intentional sound production.
                      </p>
                      <div className="pt-2">
                        <Link
                          href="/store"
                          onClick={handleCloseMenu}
                          className="daw-cta-primary w-full justify-between"
                        >
                          <span>Explore Resources</span>
                          <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
                        </Link>
                      </div>
                    </div>

                    <div className="space-y-4 border-t border-white/[0.08] pt-6">
                      <div>
                        <p className="mono-kicker text-[10px] text-[#6c7a8e] mb-1.5">
                          DIRECT CONTACT
                        </p>
                        <a
                          href="mailto:idealconceptsolutions@gmail.com"
                          className="inline-block bg-[#38e8ff] px-2.5 py-1 font-mono text-xs font-bold text-[#05070a] hover:bg-[#6bf0ff] transition-colors break-all"
                        >
                          idealconceptsolutions@gmail.com
                        </a>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          onClick={toggleSimpleView}
                          aria-pressed={simpleView}
                          className={`border px-3 py-1.5 mono-kicker text-[10px] ${
                            simpleView
                              ? "border-[#38e8ff] bg-[#38e8ff]/15 text-[#38e8ff]"
                              : "border-white/15 text-[#9aa7ba] hover:text-white"
                          }`}
                        >
                          {simpleView ? "Console View" : "Simple View"}
                        </button>
                        <button
                          type="button"
                          onClick={toggleReduceMotion}
                          aria-pressed={reduceMotion}
                          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 mono-kicker text-[10px] ${
                            reduceMotion
                              ? "border-[#38e8ff] bg-[#38e8ff]/15 text-[#38e8ff]"
                              : "border-white/15 text-[#9aa7ba] hover:text-white"
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>
                            {reduceMotion ? "Motion Reduced" : "Reduce Motion"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Company & Services */}
                  <div className="lg:col-span-4 space-y-6">
                    <p className="mono-kicker text-[#6c7a8e]">
                      [01] COMPANY &amp; SERVICES
                    </p>
                    <ul className="space-y-3">
                      {COMPANY_LINKS.map((item, idx) => (
                        <motion.li
                          key={item.href}
                          initial={
                            effectiveReducedMotion
                              ? false
                              : { opacity: 0, y: 24 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            effectiveReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: -12 }
                          }
                          transition={{
                            duration: effectiveReducedMotion ? 0.1 : 0.42,
                            delay: effectiveReducedMotion
                              ? 0
                              : 0.16 + idx * 0.045,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <SlotRollLink
                            href={item.href}
                            label={item.label}
                            isCurrent={pathname === item.href}
                            onClick={handleCloseMenu}
                            className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] tracking-[-0.03em] text-[#f3f5f8]"
                          />
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  {/* Column 3: Learn & Connect */}
                  <div className="lg:col-span-4 space-y-6">
                    <p className="mono-kicker text-[#6c7a8e]">
                      [02] LEARN &amp; CONNECT
                    </p>
                    <ul className="space-y-3">
                      {LEARN_LINKS.map((item, idx) => (
                        <motion.li
                          key={item.href}
                          initial={
                            effectiveReducedMotion
                              ? false
                              : { opacity: 0, y: 24 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            effectiveReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: -12 }
                          }
                          transition={{
                            duration: effectiveReducedMotion ? 0.1 : 0.42,
                            delay: effectiveReducedMotion
                              ? 0
                              : 0.22 + idx * 0.045,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <SlotRollLink
                            href={item.href}
                            label={item.label}
                            isCurrent={pathname === item.href}
                            onClick={handleCloseMenu}
                            className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[34px] tracking-[-0.03em] text-[#f3f5f8]"
                          />
                        </motion.li>
                      ))}
                    </ul>

                    <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between text-xs font-mono text-[#6c7a8e]">
                      <span>LAGOS / NG · {lagosTime} WAT</span>
                      <Link
                        href="/admin/sign-in"
                        onClick={handleCloseMenu}
                        className="hover:text-[#38e8ff] transition-colors"
                      >
                        STAFF ACCESS →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
