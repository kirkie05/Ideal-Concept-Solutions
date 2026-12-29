"use client";

import React, { useCallback, useRef, useState } from "react";

interface RotaryKnobProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  accentColor?: string;
  size?: number;
  onChange: (next: number) => void;
  formatValue?: (val: number) => string;
  disabled?: boolean;
}

export function RotaryKnob({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  accentColor = "#38e8ff",
  size = 84,
  onChange,
  formatValue,
  disabled = false,
}: RotaryKnobProps) {
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ y: number; startVal: number } | null>(null);

  const clamped = Math.min(max, Math.max(min, value));
  const ratio = max === min ? 0 : (clamped - min) / (max - min);
  // Arc sweeps from -135deg to +135deg (270 degrees total)
  const angleDeg = -135 + ratio * 270;

  const commitValue = useCallback(
    (raw: number) => {
      const snapped = Math.round(raw / step) * step;
      const bounded = Math.min(max, Math.max(min, Number(snapped.toFixed(2))));
      onChange(bounded);
    },
    [max, min, onChange, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { y: e.clientY, startVal: clamped };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || disabled) return;
    const dy = dragStartRef.current.y - e.clientY;
    const range = max - min;
    const delta = (dy / 140) * range;
    commitValue(dragStartRef.current.startVal + delta);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      commitValue(clamped + step);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      commitValue(clamped - step);
    } else if (e.key === "Home") {
      e.preventDefault();
      commitValue(min);
    } else if (e.key === "End") {
      e.preventDefault();
      commitValue(max);
    }
  };

  const handleClickStep = () => {
    if (disabled) return;
    // Gentle single-click cycle for quick desktop/mobile discovery when not dragging
    const next = clamped + step > max ? min : clamped + step;
    commitValue(next);
  };

  // SVG Ring Geometry
  const r = 38;
  const circumference = 2 * Math.PI * r;
  const arcLength = circumference * 0.75; // 270 deg
  const activeLength = arcLength * ratio;

  const displayText = formatValue
    ? formatValue(clamped)
    : `${clamped}${unit}`;

  return (
    <div className="flex flex-col items-center gap-2.5 select-none">
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={displayText}
        data-cursor="DRAG"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onKeyDown={handleKeyDown}
        onDoubleClick={handleClickStep}
        style={{ width: size, height: size }}
        className={`relative flex items-center justify-center rounded-full touch-none ${
          disabled ? "opacity-40 cursor-not-allowed" : "cursor-ns-resize"
        }`}
      >
        {/* Outer Illuminated SVG Ring */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full -rotate-[225deg]"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="4.5"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={accentColor}
            strokeWidth="4.5"
            strokeDasharray={`${activeLength} ${circumference}`}
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 6px ${accentColor}88)`,
              transition: dragging ? "none" : "stroke-dasharray 180ms ease-out",
            }}
          />
        </svg>

        {/* Recessed Aluminum Knob Cap */}
        <div
          className="daw-knob-body relative rounded-full border border-white/10"
          style={{
            width: size * 0.66,
            height: size * 0.66,
            transform: `rotate(${angleDeg}deg)`,
            transition: dragging ? "none" : "transform 160ms ease-out",
          }}
        >
          <span
            className="absolute left-1/2 top-[12%] h-[26%] w-[3px] -translate-x-1/2 rounded-full"
            style={{
              backgroundColor: accentColor,
              boxShadow: `0 0 8px ${accentColor}`,
            }}
          />
        </div>
      </div>

      <div className="text-center">
        <p className="mono-kicker text-[10px] text-[#9aa7ba]">{label}</p>
        <p className="font-mono text-xs font-semibold text-[#f3f5f8] mt-0.5 tabular-nums">
          {displayText}
        </p>
      </div>
    </div>
  );
}
