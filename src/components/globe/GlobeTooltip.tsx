"use client";

import React from "react";
import type { CountryRecord } from "@/types/country";
import { useExploreStore } from "@/lib/explore-store";
import { DATA_LAYERS } from "@/lib/data-layers";

interface GlobeTooltipProps {
  country: CountryRecord | null;
  coords: { x: number; y: number } | null;
}

export default function GlobeTooltip({ country, coords }: GlobeTooltipProps) {
  const activeLayerId = useExploreStore((s) => s.activeLayerId);

  if (!country || !coords) return null;

  const activeLayer = activeLayerId !== "none" ? DATA_LAYERS[activeLayerId] : null;
  const layerValue = activeLayer && country ? activeLayer.getCountryValue(country) : null;

  return (
    <div
      style={{
        left: `${coords.x + 16}px`,
        top: `${coords.y - 32}px`,
      }}
      className="fixed pointer-events-none z-40 transition-all duration-75 ease-out"
    >
      <div className="bg-[#101B2C]/90 backdrop-blur-md border border-[#55D6E8]/40 rounded-[var(--radius-md)] px-3.5 py-2.5 shadow-[0_4px_24px_rgba(0,0,0,0.7),0_0_12px_rgba(85,214,232,0.25)] min-w-[170px] animate-fadeIn space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl leading-none">{country.flagEmoji || "🌐"}</span>
            <span className="text-sm font-semibold text-[#E8EEF7] tracking-tight">
              {country.name}
            </span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#070B14]/80 text-[#55D6E8] border border-[#55D6E8]/30">
            {country.code}
          </span>
        </div>

        {/* Active Layer Metric Indicator */}
        {activeLayer && layerValue && (
          <div className="p-1.5 rounded bg-[#152236] border border-[#55D6E8]/30 flex items-center justify-between text-xs font-mono">
            <span className="text-[#94A3B8] text-[10px] flex items-center gap-1">
              <span>{activeLayer.icon}</span>
              <span>{activeLayer.shortTitle}:</span>
            </span>
            <span className="text-[#55D6E8] font-bold">
              {layerValue.display}
            </span>
          </div>
        )}

        <div className="text-[11px] text-[#94A3B8] flex items-center justify-between">
          <span>{country.capital?.[0] ? `Capital: ${country.capital[0]}` : country.region}</span>
          <span className="text-[#55D6E8] text-[10px] font-medium ml-2">Click to open →</span>
        </div>
      </div>
    </div>
  );
}
