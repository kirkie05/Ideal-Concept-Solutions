"use client";

import React, { useMemo, useState } from "react";
import { Power, RotateCcw } from "lucide-react";
import { RotaryKnob } from "./RotaryKnob";
import { useMotionPrefs } from "@/components/motion/MotionProvider";

type PresetKey = "worship" | "orchestral" | "broadcast";

const PRESETS: Record<
  PresetKey,
  {
    label: string;
    note: string;
    compRatio: number;
    focusKhz: number;
    low: number;
    mid: number;
    high: number;
    air: number;
    reverb: number;
    delay: number;
    mix: number;
  }
> = {
  worship: {
    label: "Worship Clarity",
    note: "Balanced low-mid control with vocal focus and restrained ambience.",
    compRatio: 4,
    focusKhz: 5.2,
    low: 1,
    mid: -2,
    high: 3,
    air: 4,
    reverb: 32,
    delay: 17,
    mix: 72,
  },
  orchestral: {
    label: "Orchestral Depth",
    note: "Open dynamics for strings, brass and full ensemble headroom.",
    compRatio: 2.5,
    focusKhz: 3.8,
    low: 3,
    mid: 1,
    high: 2,
    air: 5,
    reverb: 48,
    delay: 12,
    mix: 64,
  },
  broadcast: {
    label: "Broadcast Focus",
    note: "Tighter dynamic ceiling for consistent online and livestream translation.",
    compRatio: 5.5,
    focusKhz: 4.4,
    low: -1,
    mid: 2,
    high: 3,
    air: 2,
    reverb: 20,
    delay: 10,
    mix: 84,
  },
};

export function StudioGradeProcessor() {
  const { simpleView } = useMotionPrefs();

  const [activePreset, setActivePreset] = useState<PresetKey>("worship");
  const [modulesOn, setModulesOn] = useState({
    dynamics: true,
    tone: true,
    space: true,
    sfx: true,
  });

  const [compRatio, setCompRatio] = useState(4);
  const [focusKhz, setFocusKhz] = useState(5.2);
  const [low, setLow] = useState(1);
  const [mid, setMid] = useState(-2);
  const [high, setHigh] = useState(3);
  const [air, setAir] = useState(4);
  const [reverb, setReverb] = useState(32);
  const [delay, setDelay] = useState(17);
  const [mix, setMix] = useState(72);

  const applyPreset = (key: PresetKey) => {
    const p = PRESETS[key];
    setActivePreset(key);
    setCompRatio(p.compRatio);
    setFocusKhz(p.focusKhz);
    setLow(p.low);
    setMid(p.mid);
    setHigh(p.high);
    setAir(p.air);
    setReverb(p.reverb);
    setDelay(p.delay);
    setMix(p.mix);
    setModulesOn({ dynamics: true, tone: true, space: true, sfx: true });
  };

  const toggleModule = (mod: keyof typeof modulesOn) => {
    setModulesOn((prev) => ({ ...prev, [mod]: !prev[mod] }));
  };

  const curvePath = useMemo(() => {
    const scale = modulesOn.tone ? 1 : 0.15;
    const pts = [
      { x: 20, y: 65 - low * 4.5 * scale },
      { x: 115, y: 65 - mid * 4.5 * scale },
      { x: 215, y: 65 - high * 4.5 * scale },
      { x: 315, y: 65 - air * 4.5 * scale },
    ];
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${mx} ${pts[i].y}, ${mx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return { d, pts };
  }, [low, mid, high, air, modulesOn.tone]);

  if (simpleView) {
    return (
      <div className="border border-white/10 bg-[#0d1118] p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="mono-kicker text-[#38e8ff]">
            STUDIOGRADE1 SIGNAL PERSPECTIVES (SIMPLE VIEW)
          </p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`border px-3 py-1.5 mono-kicker text-[10px] ${
                  activePreset === key
                    ? "border-[#38e8ff] bg-[#38e8ff]/10 text-[#38e8ff]"
                    : "border-white/15 text-[#9aa7ba]"
                }`}
              >
                {PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-[#f3f5f8] text-lg font-display font-bold">
          {PRESETS[activePreset].label}
        </p>
        <p className="text-[#9aa7ba] text-sm max-w-2xl">
          {PRESETS[activePreset].note}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs text-[#9aa7ba]">
          <div className="border border-white/10 p-3">
            <span className="text-[#ff3b9a] block">DYNAMICS</span>
            Ratio {compRatio}:1 · Focus {focusKhz} kHz
          </div>
          <div className="border border-white/10 p-3">
            <span className="text-[#38e8ff] block">TONE EQ</span>
            L {low} / M {mid} / H {high} / Air {air} dB
          </div>
          <div className="border border-white/10 p-3">
            <span className="text-[#8b5cf6] block">SPACE</span>
            Reverb {reverb}% · Delay {delay}%
          </div>
          <div className="border border-white/10 p-3">
            <span className="text-[#f59e0b] block">MASTER BLEND</span>
            {mix}% Intentional Mix
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="daw-chassis p-6 sm:p-8 space-y-6"
      aria-label="Studio Grade 1 Interactive Signal Chain"
    >
      {/* Preset & Reset Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="mono-kicker text-[#38e8ff]">
            INTERACTIVE SIGNAL PHILOSOPHY · ILLUSTRATIVE CONSOLE
          </p>
          <p className="text-sm text-[#9aa7ba] mt-1">
            {PRESETS[activePreset].note}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              data-cursor="PRESET"
              className={`border px-3 py-1.5 mono-kicker text-[10px] transition-colors ${
                activePreset === key
                  ? "border-[#38e8ff] bg-[#38e8ff]/12 text-[#38e8ff]"
                  : "border-white/15 bg-[#090d13] text-[#9aa7ba] hover:text-[#f3f5f8]"
              }`}
            >
              {PRESETS[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => applyPreset("worship")}
            className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 mono-kicker text-[10px] text-[#9aa7ba] hover:text-[#f3f5f8]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Console</span>
          </button>
        </div>
      </div>

      {/* 4 Module Power Headers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(
          [
            { key: "dynamics", title: "DYNAMICS", sub: "CONTROL", color: "#ff3b9a" },
            { key: "tone", title: "TONE", sub: "SHAPE", color: "#38e8ff" },
            { key: "space", title: "SPACE", sub: "DEPTH", color: "#8b5cf6" },
            { key: "sfx", title: "SFX / BLEND", sub: "ENHANCE", color: "#f59e0b" },
          ] as const
        ).map((m) => {
          const on = modulesOn[m.key];
          return (
            <button
              key={m.key}
              type="button"
              aria-pressed={on}
              onClick={() => toggleModule(m.key)}
              className="daw-recessed p-4 flex items-center justify-between text-left transition-colors hover:border-white/25"
              style={{
                borderColor: on ? `${m.color}66` : undefined,
              }}
            >
              <div>
                <span
                  className="mono-kicker text-xs block"
                  style={{ color: on ? m.color : "#6c7a8e" }}
                >
                  {m.title}
                </span>
                <span className="mono-kicker text-[10px] text-[#6c7a8e]">
                  {m.sub} · {on ? "ACTIVE" : "BYPASS"}
                </span>
              </div>
              <Power
                className="h-4 w-4 transition-colors"
                style={{ color: on ? m.color : "#475569" }}
              />
            </button>
          );
        })}
      </div>

      {/* Tactile Knobs, EQ Graph & Faders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Dynamics Module */}
        <div className="lg:col-span-3 daw-recessed p-5 flex items-center justify-around gap-4">
          <RotaryKnob
            label="COMP RATIO"
            value={compRatio}
            min={1}
            max={10}
            step={0.5}
            accentColor="#ff3b9a"
            disabled={!modulesOn.dynamics}
            onChange={setCompRatio}
            formatValue={(v) => `${v.toFixed(1)}:1`}
          />
          <RotaryKnob
            label="FOCUS"
            value={focusKhz}
            min={1}
            max={12}
            step={0.2}
            accentColor="#ff3b9a"
            disabled={!modulesOn.dynamics}
            onChange={setFocusKhz}
            formatValue={(v) => `${v.toFixed(1)} kHz`}
          />
        </div>

        {/* Tone EQ Analyzer + 4 Vertical Faders */}
        <div className="lg:col-span-5 daw-recessed p-5 space-y-4">
          <svg viewBox="0 0 335 120" className="w-full h-[108px]" aria-hidden="true">
            {[25, 65, 105].map((y) => (
              <line
                key={y}
                x1="10"
                y1={y}
                x2="325"
                y2={y}
                stroke="rgba(255,255,255,0.06)"
              />
            ))}
            <path
              d={`${curvePath.d} L 315 112 L 20 112 Z`}
              fill="#38e8ff"
              fillOpacity={modulesOn.tone ? "0.1" : "0.02"}
            />
            <path
              d={curvePath.d}
              fill="none"
              stroke={modulesOn.tone ? "#38e8ff" : "#475569"}
              strokeWidth="2.5"
              style={{
                filter: modulesOn.tone
                  ? "drop-shadow(0 0 8px rgba(56,232,255,0.75))"
                  : "none",
              }}
            />
            {curvePath.pts.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r="4"
                fill="#06080b"
                stroke={modulesOn.tone ? "#38e8ff" : "#475569"}
                strokeWidth="2"
              />
            ))}
          </svg>

          {/* 4 Accessible EQ Band Sliders */}
          <div className="grid grid-cols-4 gap-3 pt-1">
            {[
              { id: "eq-low", label: "LOW", val: low, set: setLow },
              { id: "eq-mid", label: "MID", val: mid, set: setMid },
              { id: "eq-high", label: "HIGH", val: high, set: setHigh },
              { id: "eq-air", label: "AIR", val: air, set: setAir },
            ].map((band) => (
              <div key={band.id} className="flex flex-col items-center gap-1.5">
                <input
                  id={band.id}
                  type="range"
                  min={-9}
                  max={9}
                  step={1}
                  disabled={!modulesOn.tone}
                  value={band.val}
                  onChange={(e) => band.set(Number(e.target.value))}
                  aria-label={`${band.label} EQ band`}
                  className="w-full accent-[#38e8ff] cursor-pointer disabled:opacity-40"
                />
                <label
                  htmlFor={band.id}
                  className="mono-kicker text-[10px] text-[#9aa7ba]"
                >
                  {band.label} {band.val > 0 ? `+${band.val}` : band.val}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Space + Master Mix Knobs */}
        <div className="lg:col-span-4 daw-recessed p-5 flex items-center justify-around gap-3">
          <RotaryKnob
            label="REVERB"
            value={reverb}
            min={0}
            max={100}
            step={2}
            unit="%"
            size={74}
            accentColor="#8b5cf6"
            disabled={!modulesOn.space}
            onChange={setReverb}
          />
          <RotaryKnob
            label="DELAY"
            value={delay}
            min={0}
            max={100}
            step={2}
            unit="%"
            size={74}
            accentColor="#8b5cf6"
            disabled={!modulesOn.space}
            onChange={setDelay}
          />
          <RotaryKnob
            label="MIX"
            value={mix}
            min={0}
            max={100}
            step={2}
            unit="%"
            size={84}
            accentColor="#f59e0b"
            disabled={!modulesOn.sfx}
            onChange={setMix}
          />
        </div>
      </div>
    </div>
  );
}
