"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { RotaryKnob } from "./RotaryKnob";
import { useMotionPrefs } from "@/components/motion/MotionProvider";

export interface ConsoleChannel {
  id: "services" | "learn" | "projects" | "partner";
  index: number;
  label: string;
  moduleTag: string;
  accent: string;
  heading: string;
  body: string;
  actionLabel: string;
  href: string;
  eqPoints: [number, number, number, number, number]; // -12..+12 dB visual contour
  meterLeft: number;
  meterRight: number;
}

const CHANNELS: ConsoleChannel[] = [
  {
    id: "services",
    index: 0,
    label: "Services",
    moduleTag: "DYNAMICS · CH 01",
    accent: "#ff3b9a",
    heading: "Build a better sound experience.",
    body: "Find professional support for your next installation, recording or live event.",
    actionLabel: "Explore Services",
    href: "/services",
    eqPoints: [-2, 4, 2, 6, 3],
    meterLeft: 78,
    meterRight: 74,
  },
  {
    id: "learn",
    index: 1,
    label: "Learn",
    moduleTag: "TONE · CH 02",
    accent: "#38e8ff",
    heading: "Understand what you hear.",
    body: "Develop your technical understanding and creative judgement through practical resources and training.",
    actionLabel: "Explore Learning",
    href: "/training",
    eqPoints: [1, 3, -1, 5, 7],
    meterLeft: 66,
    meterRight: 70,
  },
  {
    id: "projects",
    index: 2,
    label: "Projects",
    moduleTag: "SPACE · CH 03",
    accent: "#8b5cf6",
    heading: "Experience behind the teaching.",
    body: "Explore selected work and the specific role we played in each production.",
    actionLabel: "View Selected Work",
    href: "/projects",
    eqPoints: [4, 2, 5, 3, 2],
    meterLeft: 84,
    meterRight: 80,
  },
  {
    id: "partner",
    index: 3,
    label: "Partner",
    moduleTag: "SFX · CH 04",
    accent: "#f59e0b",
    heading: "Connect technology with practical understanding.",
    body: "Discuss useful demonstrations, educational content and professional training collaborations.",
    actionLabel: "Explore Partnerships",
    href: "/partnerships",
    eqPoints: [-1, 2, 6, 4, 6],
    meterLeft: 62,
    meterRight: 64,
  },
];

export function HeroSignalConsole() {
  const { simpleView, toggleSimpleView } = useMotionPrefs();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [contourTrim, setContourTrim] = useState(0); // -6 to +6 dB visual sculpting

  const active = CHANNELS[selectedIdx];

  const handleReset = () => {
    setSelectedIdx(0);
    setContourTrim(0);
  };

  // Build smooth SVG cubic curve from the active channel EQ contour + user trim
  const eqPath = useMemo(() => {
    const xs = [20, 95, 175, 255, 330];
    const pts = active.eqPoints.map((db, idx) => {
      const shifted = Math.max(-11, Math.min(11, db + contourTrim * (idx >= 2 ? 0.65 : 0.35)));
      const y = 70 - shifted * 4.2;
      return { x: xs[idx], y };
    });

    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${midX} ${pts[i].y}, ${midX} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return { line: d, pts };
  }, [active, contourTrim]);

  return (
    <div
      className="daw-chassis p-6 sm:p-8 flex flex-col gap-6"
      aria-label="Interactive ICS channel selector"
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: active.accent,
              boxShadow: `0 0 10px ${active.accent}`,
            }}
          />
          <span className="mono-kicker text-[11px] text-[#9aa7ba]">
            SELECT A CHANNEL · {active.moduleTag}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 border border-white/10 px-2.5 py-1 mono-kicker text-[10px] text-[#9aa7ba] hover:border-white/30 hover:text-[#f3f5f8] transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Console</span>
          </button>
          <button
            type="button"
            onClick={toggleSimpleView}
            aria-pressed={simpleView}
            className="border border-white/10 px-2.5 py-1 mono-kicker text-[10px] text-[#9aa7ba] hover:border-[#38e8ff] hover:text-[#38e8ff] transition-colors"
          >
            {simpleView ? "Console View" : "Simple View"}
          </button>
        </div>
      </div>

      {/* Accessible Equivalent Channel Tabs (FR-02) */}
      <div
        role="tablist"
        aria-label="ICS Channels"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {CHANNELS.map((ch) => {
          const isSelected = ch.index === selectedIdx;
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedIdx(ch.index)}
              data-cursor="SELECT"
              className={`border px-3 py-2.5 text-left transition-all ${
                isSelected
                  ? "bg-[#141b27] text-[#f3f5f8]"
                  : "border-white/[0.08] bg-[#0a0d13] text-[#9aa7ba] hover:border-white/20 hover:text-[#f3f5f8]"
              }`}
              style={{
                borderColor: isSelected ? ch.accent : undefined,
                boxShadow: isSelected ? `0 0 18px -6px ${ch.accent}88` : undefined,
              }}
            >
              <span
                className="block mono-kicker text-[10px]"
                style={{ color: isSelected ? ch.accent : "#6c7a8e" }}
              >
                CH 0{ch.index + 1}
              </span>
              <span className="block font-display font-bold text-sm mt-0.5">
                {ch.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Visual EQ Contour & Tactile Controls (hidden in Simple View for distraction-free reading) */}
      {!simpleView && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Recessed Illustrative EQ Analyzer Display */}
          <div className="sm:col-span-7 daw-recessed p-4 relative overflow-hidden">
            <div className="flex items-center justify-between mono-kicker text-[10px] text-[#6c7a8e] mb-2">
              <span>CONTOUR PREVIEW</span>
              <span style={{ color: active.accent }}>ILLUSTRATIVE ONLY</span>
            </div>
            <svg
              viewBox="0 0 350 135"
              className="w-full h-[126px]"
              aria-hidden="true"
            >
              {/* Subtle Grid */}
              {[25, 70, 115].map((y) => (
                <line
                  key={y}
                  x1="12"
                  y1={y}
                  x2="338"
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
              ))}
              {[20, 95, 175, 255, 330].map((x) => (
                <line
                  key={x}
                  x1={x}
                  y1="10"
                  x2={x}
                  y2="122"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="1"
                />
              ))}

              {/* Subtle Fill */}
              <path
                d={`${eqPath.line} L 330 124 L 20 124 Z`}
                fill={active.accent}
                fillOpacity="0.09"
              />

              {/* Illuminated EQ Spline */}
              <path
                d={eqPath.line}
                fill="none"
                stroke={active.accent}
                strokeWidth="2.5"
                style={{
                  filter: `drop-shadow(0 0 8px ${active.accent}aa)`,
                }}
              />

              {/* Control Nodes */}
              {eqPath.pts.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#06080b"
                  stroke={active.accent}
                  strokeWidth="2"
                />
              ))}

              {/* Frequency axis labels */}
              <text x="20" y="133" fill="#6c7a8e" fontSize="9" fontFamily="monospace">50Hz</text>
              <text x="90" y="133" fill="#6c7a8e" fontSize="9" fontFamily="monospace">250Hz</text>
              <text x="170" y="133" fill="#6c7a8e" fontSize="9" fontFamily="monospace">1kHz</text>
              <text x="248" y="133" fill="#6c7a8e" fontSize="9" fontFamily="monospace">4kHz</text>
              <text x="312" y="133" fill="#6c7a8e" fontSize="9" fontFamily="monospace">10kHz</text>
            </svg>
          </div>

          {/* Two Real Working Tactile Rotary Knobs */}
          <div className="sm:col-span-5 daw-recessed p-4 flex items-center justify-around gap-3">
            <RotaryKnob
              label="CHANNEL"
              value={selectedIdx}
              min={0}
              max={3}
              step={1}
              size={76}
              accentColor={active.accent}
              onChange={(v) => setSelectedIdx(Math.round(v))}
              formatValue={(v) => CHANNELS[Math.round(v)]?.label.toUpperCase() || "CH"}
            />
            <RotaryKnob
              label="FOCUS TRIM"
              value={contourTrim}
              min={-6}
              max={6}
              step={1}
              size={76}
              accentColor="#38e8ff"
              onChange={(v) => setContourTrim(v)}
              formatValue={(v) => `${v > 0 ? "+" : ""}${v} dB`}
            />
          </div>
        </div>
      )}

      {/* Selected Channel Content Preview + Route Action */}
      <div
        role="tabpanel"
        aria-live="polite"
        className="border-t border-white/[0.08] pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-5 min-h-[124px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2 max-w-md"
          >
            <p className="mono-kicker text-[10px]" style={{ color: active.accent }}>
              SELECTED CHANNEL · {active.label.toUpperCase()}
            </p>
            <h2 className="font-display font-bold text-2xl text-[#f3f5f8] leading-snug">
              {active.heading}
            </h2>
            <p className="text-sm text-[#9aa7ba] leading-relaxed">{active.body}</p>
          </motion.div>
        </AnimatePresence>

        <Link
          href={active.href}
          data-cursor="OPEN"
          className="daw-cta-primary shrink-0"
        >
          <span>{active.actionLabel}</span>
          <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
        </Link>
      </div>
    </div>
  );
}
