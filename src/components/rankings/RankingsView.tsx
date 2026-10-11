"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAllRankings } from "@/lib/discovery-service";
import { useExploreStore } from "@/lib/explore-store";

export default function RankingsView() {
  const router = useRouter();
  const selectCountry = useExploreStore((s) => s.selectCountry);
  const categories = getAllRankings();
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    categories[0]?.id || "population"
  );

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) || categories[0];

  const maxValue = activeCategory?.items[0]?.value || 1;

  const handleExploreOnGlobe = (code: string) => {
    selectCountry(code);
    router.push("/");
  };

  const getRankBadgeClass = (rank: number) => {
    if (rank === 1)
      return "bg-[#F59E0B]/20 text-[#FBBF24] border-[#F59E0B]/50 shadow-[0_0_12px_rgba(245,158,11,0.3)]";
    if (rank === 2)
      return "bg-slate-400/20 text-slate-200 border-slate-400/50 shadow-[0_0_12px_rgba(148,163,184,0.3)]";
    if (rank === 3)
      return "bg-[#B45309]/20 text-[#D97706] border-[#B45309]/50 shadow-[0_0_12px_rgba(180,83,9,0.3)]";
    return "bg-[#152236] text-[#94A3B8] border-[var(--color-border)]";
  };

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-[#070B14] text-[#E8EEF7] py-8 px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/20 mb-3">
          <span>🏆</span>
          <span>Screen F — Global Demographic & Economic Rankings</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#E8EEF7] mb-3">
          Global Sovereign Rankings
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
          Authoritative leaderboards across population, territorial expanse, nominal GDP per capita, and settlement density sourced from official UN and World Bank accounts.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {categories.map((cat) => {
          const isActive = cat.id === activeCategoryId;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryId(cat.id)}
              className={`p-4 rounded-[var(--radius-lg)] border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isActive
                  ? "bg-[#101B2C] border-[#55D6E8] shadow-[0_4px_20px_rgba(85,214,232,0.15)] ring-1 ring-[#55D6E8]"
                  : "ws-panel border-[var(--color-border)] hover:border-[#55D6E8]/40 hover:bg-[#152236]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-[10px] font-mono text-[#94A3B8]">
                  {cat.year}
                </span>
              </div>
              <div>
                <h3 className={`text-sm font-bold ${isActive ? "text-[#55D6E8]" : "text-[#E8EEF7]"}`}>
                  {cat.shortTitle}
                </h3>
                <p className="text-[11px] text-[#94A3B8] line-clamp-1 mt-0.5">
                  {cat.metric} ({cat.unit})
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Category Header Banner */}
      {activeCategory && (
        <div className="ws-panel p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">{activeCategory.icon}</span>
              <h2 className="text-lg font-bold text-[#E8EEF7]">
                {activeCategory.title}
              </h2>
            </div>
            <p className="text-xs text-[#94A3B8] max-w-2xl">
              {activeCategory.description}
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-[#94A3B8] shrink-0 border-t md:border-t-0 md:border-l border-[var(--color-border)] pt-3 md:pt-0 md:pl-5">
            <div>
              <div className="text-[10px] text-[#64748B] uppercase">Source</div>
              <div className="text-[#E8EEF7] font-medium">{activeCategory.source}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#64748B] uppercase">Cycle</div>
              <div className="text-[#55D6E8] font-medium">{activeCategory.year}</div>
            </div>
          </div>
        </div>
      )}

      {/* Rankings Leaderboard List */}
      <div className="space-y-3 mb-10">
        {activeCategory?.items.map((item) => {
          const barWidthPercent = Math.max(
            4,
            Math.min(100, Math.round((item.value / maxValue) * 100))
          );

          return (
            <div
              key={item.countryCode}
              className="ws-panel p-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] hover:border-[#55D6E8]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
            >
              {/* Rank & Country Info */}
              <div className="flex items-center gap-3.5 min-w-[240px]">
                {/* Rank Badge */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-mono font-bold text-sm shrink-0 border ${getRankBadgeClass(
                    item.rank
                  )}`}
                >
                  #{item.rank}
                </div>

                {/* Country Name & Region */}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{item.flagEmoji}</span>
                    <span className="text-sm font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
                      {item.countryName}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#152236] text-[#94A3B8]">
                      {item.countryCode}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#94A3B8] font-mono mt-0.5">
                    {item.region} {item.contextNote && `• ${item.contextNote}`}
                  </div>
                </div>
              </div>

              {/* Relative Bar Visualization */}
              <div className="flex-1 max-w-md hidden md:block">
                <div className="w-full bg-[#070B14] rounded-full h-2 overflow-hidden border border-[var(--color-border)]">
                  <div
                    className="h-full bg-gradient-to-r from-[#0284C7] to-[#55D6E8] rounded-full transition-all duration-500"
                    style={{ width: `${barWidthPercent}%` }}
                  />
                </div>
              </div>

              {/* Value & Actions */}
              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="text-right">
                  <div className="text-sm sm:text-base font-bold font-mono text-[#55D6E8]">
                    {item.formattedValue}
                  </div>
                  <div className="text-[10px] font-mono text-[#94A3B8]">
                    {activeCategory.unit}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleExploreOnGlobe(item.countryCode)}
                    title="View on 3D Globe"
                    className="p-2 rounded-[var(--radius-md)] bg-[#152236] text-[#55D6E8] hover:bg-[#55D6E8] hover:text-[#070B14] transition-colors border border-[var(--color-border)] cursor-pointer text-xs"
                  >
                    🌐
                  </button>
                  <Link
                    href={`/country/${item.countryCode}`}
                    title="Open Country Dossier"
                    className="px-2.5 py-1.5 rounded-[var(--radius-md)] bg-[#152236] text-[#E8EEF7] hover:bg-[#1E2E48] hover:border-[#55D6E8]/40 transition-colors border border-[var(--color-border)] text-xs font-semibold"
                  >
                    Dossier →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Methodology & Data Citations */}
      <div className="ws-panel p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] text-xs text-[#94A3B8] leading-relaxed">
        <h4 className="text-sm font-bold text-[#E8EEF7] mb-2 flex items-center gap-2">
          <span>📚</span>
          <span>Data Governance & Statistical Methodology</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
          <div>
            <strong className="text-[#E8EEF7]">Source Standards:</strong> Rankings represent official returns from the United Nations Statistics Division, World Bank National Accounts, and Natural Earth geographical boundary vectors.
          </div>
          <div>
            <strong className="text-[#E8EEF7]">Normalization:</strong> GDP per capita metrics reflect nominal current US Dollars ($) to maintain comparability across sovereign jurisdictions.
          </div>
        </div>
      </div>
    </div>
  );
}
