"use client";

import React from "react";
import { useExploreStore } from "@/lib/explore-store";
import { DATA_LAYERS } from "@/lib/data-layers";

export default function GlobeLayerLegend() {
  const { activeLayerId, setActiveLayer } = useExploreStore();

  if (activeLayerId === "none") return null;

  const layer = DATA_LAYERS[activeLayerId];
  if (!layer) return null;

  return (
    <div className="absolute left-6 bottom-6 z-20 pointer-events-auto max-w-xs w-full bg-[#101B2C]/90 backdrop-blur-md border border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-[0_8px_32px_rgba(0,0,0,0.6)] p-3.5 space-y-2.5 animate-fadeIn">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[var(--color-border)] pb-2">
        <div className="flex items-center gap-2">
          <span className="text-base">{layer.icon}</span>
          <div>
            <h4 className="text-xs font-bold text-[#E8EEF7] leading-tight">
              {layer.title}
            </h4>
            <div className="text-[10px] text-[#94A3B8] font-mono mt-0.5">
              Unit: {layer.unit} • Year: {layer.year}
            </div>
          </div>
        </div>

        <button
          onClick={() => setActiveLayer("none")}
          className="text-[#94A3B8] hover:text-[#E8EEF7] text-xs p-1 rounded hover:bg-[#152236] transition-colors"
          title="Turn off layer"
        >
          ✕
        </button>
      </div>

      {/* Legend Steps Swatches */}
      <div className="space-y-1.5">
        {layer.legend.map((step) => (
          <div key={step.label} className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <span
                style={{ backgroundColor: step.color }}
                className="w-3.5 h-3.5 rounded-sm border border-white/20 shrink-0 shadow-sm"
              />
              <span className="text-[#E8EEF7] font-medium">{step.label}</span>
            </div>
          </div>
        ))}

        {/* Missing Data Swatch */}
        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[var(--color-border)]/60 text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <span
              style={{ backgroundColor: layer.missingColor }}
              className="w-3.5 h-3.5 rounded-sm border border-white/10 shrink-0"
            />
            <span className="italic">No data reported</span>
          </div>
        </div>
      </div>

      {/* Provenance Footer */}
      <div className="text-[9px] font-mono text-[#94A3B8] pt-1 border-t border-[var(--color-border)] flex items-center justify-between">
        <span>Source: {layer.source}</span>
        <button
          onClick={() => setActiveLayer("none")}
          className="text-[#55D6E8] hover:underline"
        >
          Close
        </button>
      </div>
    </div>
  );
}
