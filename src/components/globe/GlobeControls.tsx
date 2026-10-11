"use client";

import React from "react";

interface GlobeControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
}

export default function GlobeControls({
  onZoomIn,
  onZoomOut,
  onReset,
  autoRotate,
  onToggleAutoRotate,
}: GlobeControlsProps) {
  return (
    <div className="absolute right-4 md:right-8 bottom-24 md:bottom-28 z-30 flex flex-col gap-2">
      <div className="flex flex-col bg-[#101B2C]/85 backdrop-blur-md border border-[var(--color-border)] rounded-[var(--radius-lg)] p-1 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        {/* Zoom In */}
        <button
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom In"
          className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-md)] text-[#E8EEF7] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v12m6-6H6" />
          </svg>
        </button>

        {/* Zoom Out */}
        <button
          onClick={onZoomOut}
          title="Zoom Out"
          aria-label="Zoom Out"
          className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-md)] text-[#E8EEF7] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18 12H6" />
          </svg>
        </button>

        <div className="h-[1px] bg-[var(--color-border)] my-0.5 mx-1" />

        {/* Reset View */}
        <button
          onClick={onReset}
          title="Reset Camera View"
          aria-label="Reset View"
          className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-md)] text-[#94A3B8] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>

        {/* Auto Rotate Toggle */}
        <button
          onClick={onToggleAutoRotate}
          title={autoRotate ? "Pause Auto-Rotation" : "Enable Auto-Rotation"}
          aria-label={autoRotate ? "Pause Auto-Rotation" : "Enable Auto-Rotation"}
          className={`w-9 h-9 flex items-center justify-center rounded-[var(--radius-md)] transition-colors focus:outline-none ${
            autoRotate
              ? "text-[#55D6E8] bg-[#55D6E8]/15"
              : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
