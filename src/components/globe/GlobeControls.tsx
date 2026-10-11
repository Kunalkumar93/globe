"use client";

import React from "react";
import GlobeLayerSelector from "./GlobeLayerSelector";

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
    <div className="absolute top-6 right-6 z-20 flex flex-col items-center gap-2">
      {/* Compass Rose */}
      <div
        className="w-8 h-8 rounded-full bg-[#101B2C]/90 backdrop-blur-md border border-[var(--color-border)] shadow-[0_2px_12px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center cursor-pointer hover:border-[#55D6E8]/50 transition-all select-none group"
        onClick={onReset}
        title="Orient North / Reset Camera"
      >
        <span className="text-[9px] font-bold text-[#E8EEF7] font-mono leading-none group-hover:text-[#55D6E8]">
          N
        </span>
        <div className="w-1.5 h-3 flex flex-col items-center mt-0.5">
          <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[6px] border-b-[#EF4444]" />
          <div className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-t-[6px] border-t-[#94A3B8]" />
        </div>
      </div>

      {/* Camera Controls Group */}
      <div className="flex flex-col bg-[#101B2C]/90 backdrop-blur-md border border-[var(--color-border)] rounded-[var(--radius-lg)] p-1 shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
        {/* Zoom In */}
        <button
          onClick={onZoomIn}
          title="Zoom In"
          aria-label="Zoom In"
          className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-md)] text-[#E8EEF7] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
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
          className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-md)] text-[#E8EEF7] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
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
          className="w-8 h-8 flex items-center justify-center rounded-[var(--radius-md)] text-[#94A3B8] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          className={`w-8 h-8 flex items-center justify-center rounded-[var(--radius-md)] transition-colors focus:outline-none ${
            autoRotate
              ? "text-[#55D6E8] bg-[#55D6E8]/15"
              : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

        <div className="h-[1px] bg-[var(--color-border)] my-0.5 mx-1" />

        {/* Data Layers Selector */}
        <GlobeLayerSelector />
      </div>
    </div>
  );
}
