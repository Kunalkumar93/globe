"use client";

import React, { useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import GlobeControls from "./GlobeControls";
import GlobeTooltip from "./GlobeTooltip";
import GlobeLayerLegend from "./GlobeLayerLegend";
import type { CountryRecord } from "@/types/country";
import { getAllCountrySummaries } from "@/lib/country-registry";
import { useExploreStore } from "@/lib/explore-store";

// Dynamically import GlobeScene with ssr: false
const GlobeScene = dynamic(() => import("./GlobeScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#070B14]">
      <div className="w-16 h-16 rounded-full border-2 border-[var(--color-border)] border-t-[#55D6E8] animate-spin mb-4 shadow-[0_0_24px_rgba(85,214,232,0.4)]" />
      <span className="text-sm font-mono tracking-widest text-[#94A3B8] uppercase">
        Initializing 3D WorldSphere...
      </span>
    </div>
  ),
});

export default function GlobeCanvas() {
  const selectCountry = useExploreStore((s) => s.selectCountry);
  const selectedCountryCode = useExploreStore((s) => s.selectedCountryCode);

  const [hasWebGL] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      return Boolean(gl);
    } catch {
      return false;
    }
  });

  const [hoveredCountry, setHoveredCountry] = useState<CountryRecord | null>(null);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number } | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const handleHoverCountry = useCallback(
    (country: CountryRecord | null, screenPos: { x: number; y: number } | null) => {
      setHoveredCountry(country);
      setHoverCoords(screenPos);
    },
    []
  );

  const handleSelectCountry = useCallback(
    (code: string) => {
      selectCountry(code);
    },
    [selectCountry]
  );

  const handleZoomIn = () => {
    if (controlsRef.current) {
      const controls = controlsRef.current;
      controls.object.position.multiplyScalar(0.85);
      controls.update();
    }
  };

  const handleZoomOut = () => {
    if (controlsRef.current) {
      const controls = controlsRef.current;
      controls.object.position.multiplyScalar(1.15);
      controls.update();
    }
  };

  const handleReset = () => {
    if (controlsRef.current) {
      const controls = controlsRef.current;
      controls.reset();
      controls.object.position.set(0, 1.2, 4.2);
      controls.target.set(0, 0, 0);
      controls.update();
    }
  };

  // WebGL unavailable fallback state
  if (hasWebGL === false) {
    const countries = getAllCountrySummaries();
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-[#070B14] text-[#E8EEF7]">
        <div className="max-w-2xl w-full ws-panel p-8 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#FBBF24]/20 border border-[#FBBF24]/40 flex items-center justify-center text-[#FBBF24] mb-4">
            ⚠️
          </div>
          <h2 className="text-xl font-bold mb-2">3D Acceleration Unavailable</h2>
          <p className="text-sm text-[#94A3B8] mb-6">
            WebGL is not active in this browser session. You can still explore all countries through the interactive explorer below.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-80 overflow-y-auto p-2 border border-[var(--color-border)] rounded-[var(--radius-md)] bg-[#070B14]/60">
            {countries.map((c) => (
              <button
                key={c.code}
                onClick={() => handleSelectCountry(c.code)}
                className="flex items-center gap-2 p-2 rounded hover:bg-[#152236] text-left transition-colors"
              >
                <span>{c.flagEmoji || "🌐"}</span>
                <span className="text-xs truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#070B14]">
      {/* 3D Scene */}
      <GlobeScene
        hoveredCode={hoveredCountry ? hoveredCountry.code : null}
        selectedCode={selectedCountryCode}
        onHoverCountry={handleHoverCountry}
        onSelectCountry={handleSelectCountry}
        autoRotate={autoRotate}
        controlsRef={controlsRef}
      />

      {/* Floating Tooltip */}
      <GlobeTooltip country={hoveredCountry} coords={hoverCoords} />

      {/* Camera Controls */}
      <GlobeControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onReset={handleReset}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((prev) => !prev)}
      />

      {/* Floating Active Layer Legend */}
      <GlobeLayerLegend />
    </div>
  );
}
