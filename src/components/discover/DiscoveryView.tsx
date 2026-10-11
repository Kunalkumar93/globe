"use client";

import React, { useState, useMemo } from "react";
import type { DiscoveryCategory } from "@/types/discovery";
import { searchDiscoveryItems } from "@/lib/discovery-service";
import DiscoveryCard from "./DiscoveryCard";

const CATEGORIES: { id: DiscoveryCategory | "all"; label: string; icon: string }[] = [
  { id: "all", label: "All Curations", icon: "✨" },
  { id: "landmark", label: "Landmarks", icon: "🏛️" },
  { id: "natural-wonder", label: "Natural Wonders", icon: "🌋" },
  { id: "city", label: "Cities", icon: "🌆" },
  { id: "cuisine", label: "Gastronomy", icon: "🍲" },
  { id: "festival", label: "Festivals", icon: "🎉" },
  { id: "culture", label: "Culture", icon: "🎭" },
];

const REGIONS = [
  { id: "all", label: "All Regions" },
  { id: "Asia", label: "Asia" },
  { id: "Europe", label: "Europe" },
  { id: "Americas", label: "Americas" },
  { id: "Africa", label: "Africa" },
  { id: "Oceania", label: "Oceania" },
];

export default function DiscoveryView() {
  const [activeCategory, setActiveCategory] = useState<DiscoveryCategory | "all">("all");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredItems = useMemo(() => {
    return searchDiscoveryItems(searchQuery, activeCategory, selectedRegion);
  }, [searchQuery, activeCategory, selectedRegion]);

  const handleClearFilters = () => {
    setActiveCategory("all");
    setSelectedRegion("all");
    setSearchQuery("");
  };

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-[#070B14] text-[#E8EEF7] py-8 px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="mb-8 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/20 mb-3">
          <span>🌐</span>
          <span>Screen E — Curated Global Odyssey</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#E8EEF7] mb-3">
          Culture & Destination Discovery
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
          Journey through ancient wonders, monumental architecture, celebrated culinary arts, and living heritage across every continent, sourced with verified encyclopedic records.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="ws-panel p-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] mb-8 shadow-lg">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <span className="absolute inset-y-0 left-3 flex items-center text-[#94A3B8] pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search monuments, dishes, traditions..."
              className="w-full pl-9 pr-8 py-2 rounded-[var(--radius-md)] bg-[#070B14] border border-[var(--color-border)] text-sm text-[#E8EEF7] placeholder-[#64748B] focus:outline-none focus:border-[#55D6E8] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-2.5 flex items-center text-[#94A3B8] hover:text-[#E8EEF7]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Region Select */}
          <div className="w-full md:w-auto flex items-center gap-2 self-start md:self-auto">
            <span className="text-xs text-[#94A3B8] font-mono shrink-0">Region:</span>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="py-2 px-3 rounded-[var(--radius-md)] bg-[#070B14] border border-[var(--color-border)] text-xs text-[#E8EEF7] focus:outline-none focus:border-[#55D6E8] transition-colors cursor-pointer"
            >
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id} className="bg-[#101B2C]">
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills Carousel/Wrap */}
        <div className="mt-4 pt-4 border-t border-[var(--color-border)]/60 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((c) => {
            const isActive = activeCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_12px_rgba(85,214,232,0.4)]"
                    : "bg-[#152236] text-[#94A3B8] border border-[var(--color-border)] hover:text-[#E8EEF7] hover:bg-[#1E2E48]"
                }`}
              >
                <span>{c.icon}</span>
                <span>{c.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header Count */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs font-mono text-[#94A3B8]">
          Showing <strong className="text-[#E8EEF7]">{filteredItems.length}</strong> authenticated records
        </span>

        {(searchQuery || activeCategory !== "all" || selectedRegion !== "all") && (
          <button
            onClick={handleClearFilters}
            className="text-xs text-[#55D6E8] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Reset filters</span>
            <span>↺</span>
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <DiscoveryCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="ws-panel p-12 text-center rounded-[var(--radius-lg)] border border-[var(--color-border)] max-w-md mx-auto">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#152236] border border-[var(--color-border)] flex items-center justify-center text-2xl mb-4">
            🔍
          </div>
          <h3 className="text-lg font-bold text-[#E8EEF7] mb-2">No Curations Found</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed mb-6">
            No destinations or cultural items match your current filter criteria. Try adjusting your query or resetting filters.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 rounded-[var(--radius-md)] text-xs font-semibold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
