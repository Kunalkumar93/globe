"use client";

import React from "react";
import type { CountryRecord } from "@/types/country";

interface GlobeTooltipProps {
  country: CountryRecord | null;
  coords: { x: number; y: number } | null;
}

export default function GlobeTooltip({ country, coords }: GlobeTooltipProps) {
  if (!country || !coords) return null;

  return (
    <div
      style={{
        left: `${coords.x + 16}px`,
        top: `${coords.y - 32}px`,
      }}
      className="fixed pointer-events-none z-40 transition-all duration-75 ease-out"
    >
      <div className="bg-[#101B2C]/90 backdrop-blur-md border border-[#55D6E8]/40 rounded-[var(--radius-md)] px-3.5 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.7),0_0_12px_rgba(85,214,232,0.25)] min-w-[160px] animate-fadeIn">
        <div className="flex items-center justify-between gap-2 mb-1">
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

        <div className="text-[11px] text-[#94A3B8] flex items-center justify-between">
          <span>{country.capital?.[0] ? `Capital: ${country.capital[0]}` : country.region}</span>
          <span className="text-[#55D6E8] text-[10px] font-medium ml-2">Click to open →</span>
        </div>
      </div>
    </div>
  );
}
