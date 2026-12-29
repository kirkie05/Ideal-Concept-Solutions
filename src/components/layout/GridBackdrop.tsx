import React from "react";

export function GridBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="ics-container h-full">
        <div className="grid h-full grid-cols-2 md:grid-cols-4 border-x border-white/[0.055]">
          <div className="border-r border-white/[0.055]" />
          <div className="hidden md:block border-r border-white/[0.055]" />
          <div className="hidden md:block border-r border-white/[0.055]" />
          <div />
        </div>
      </div>
    </div>
  );
}
