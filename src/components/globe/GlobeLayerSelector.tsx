"use client";

import React, { useState, useRef, useEffect } from "react";
import { useExploreStore } from "@/lib/explore-store";
import { DATA_LAYERS } from "@/lib/data-layers";
import type { DataLayerId } from "@/types/layers";

export default function GlobeLayerSelector() {
  const { activeLayerId, setActiveLayer } = useExploreStore();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options: { id: DataLayerId; label: string; icon: string; desc: string }[] = [
    {
      id: "none",
      label: "Natural Earth",
      icon: "🌍",
      desc: "NASA Blue Marble satellite imagery and topography",
    },
    {
      id: "population",
      label: DATA_LAYERS.population.title,
      icon: DATA_LAYERS.population.icon,
      desc: DATA_LAYERS.population.description,
    },
    {
      id: "gdp_per_capita",
      label: DATA_LAYERS.gdp_per_capita.title,
      icon: DATA_LAYERS.gdp_per_capita.icon,
      desc: DATA_LAYERS.gdp_per_capita.description,
    },
    {
      id: "density",
      label: DATA_LAYERS.density.title,
      icon: DATA_LAYERS.density.icon,
      desc: DATA_LAYERS.density.description,
    },
  ];

  return (
    <div ref={containerRef} className="relative select-none">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        title="Toggle Geographic Data Layers"
        className={`w-8 h-8 rounded-[var(--radius-md)] flex items-center justify-center transition-all focus:outline-none ${
          activeLayerId !== "none"
            ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_12px_rgba(85,214,232,0.5)] font-bold"
            : "text-[#94A3B8] hover:text-[#55D6E8] hover:bg-[#152236]"
        }`}
      >
        <span className="text-xs">🛡️</span>
      </button>

      {/* Flyout Menu */}
      {isOpen && (
        <div className="absolute right-full top-0 mr-2 w-64 bg-[#101B2C]/95 backdrop-blur-md border border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-[0_12px_36px_rgba(0,0,0,0.8)] p-2 space-y-1 z-50 animate-fadeIn">
          <div className="px-3 py-1.5 border-b border-[var(--color-border)] flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
              Data Layers
            </span>
            {activeLayerId !== "none" && (
              <button
                onClick={() => {
                  setActiveLayer("none");
                  setIsOpen(false);
                }}
                className="text-[10px] text-[#55D6E8] hover:underline font-mono"
              >
                Reset to Natural
              </button>
            )}
          </div>

          <div className="space-y-1 pt-1">
            {options.map((opt) => {
              const isActive = activeLayerId === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => {
                    setActiveLayer(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full p-2.5 rounded-[var(--radius-md)] text-left flex items-start gap-2.5 transition-all ${
                    isActive
                      ? "bg-[#152236] border border-[#55D6E8]/40 shadow-[0_0_8px_rgba(85,214,232,0.15)]"
                      : "hover:bg-[#152236]/60 border border-transparent"
                  }`}
                >
                  <span className="text-base shrink-0 mt-0.5">{opt.icon}</span>
                  <div className="overflow-hidden">
                    <div
                      className={`text-xs font-semibold leading-tight ${
                        isActive ? "text-[#55D6E8]" : "text-[#E8EEF7]"
                      }`}
                    >
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-[#94A3B8] line-clamp-1 mt-0.5">
                      {opt.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
