"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { CountryProfile } from "@/types/country";
import { getBaselineProfile, getCountryProfile } from "@/lib/country-data";
import { COMPARISON_METRICS } from "@/lib/comparison-metrics";
import ComparisonBarChart from "./ComparisonBarChart";
import ComparisonTable from "./ComparisonTable";
import CountrySelectorModal from "./CountrySelectorModal";

const PRESET_COMPARISONS = [
  { label: "USA vs Japan", codes: ["USA", "JPN"] },
  { label: "Germany vs France", codes: ["DEU", "FRA"] },
  { label: "India vs Brazil", codes: ["IND", "BRA"] },
  { label: "Canada vs Australia", codes: ["CAN", "AUS"] },
  { label: "Norway vs Iceland", codes: ["NOR", "ISL"] },
];

export default function ComparisonStudioView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize from search params or default
  const [selectedCodes, setSelectedCodes] = useState<string[]>(() => {
    const c1 = searchParams.get("c1") || searchParams.get("country1");
    const c2 = searchParams.get("c2") || searchParams.get("country2");
    const c3 = searchParams.get("c3") || searchParams.get("country3");

    const list: string[] = [];
    if (c1) list.push(c1.toUpperCase());
    if (c2) list.push(c2.toUpperCase());
    if (c3) list.push(c3.toUpperCase());

    if (list.length >= 2) return list;
    return ["USA", "JPN"];
  });

  const [profiles, setProfiles] = useState<CountryProfile[]>(() => {
    const initial: CountryProfile[] = [];
    const c1 = searchParams.get("c1") || searchParams.get("country1") || "USA";
    const c2 = searchParams.get("c2") || searchParams.get("country2") || "JPN";
    const b1 = getBaselineProfile(c1.toUpperCase());
    const b2 = getBaselineProfile(c2.toUpperCase());
    if (b1) initial.push(b1);
    if (b2) initial.push(b2);
    return initial;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"charts" | "table" | "sources">("charts");

  // Modal selector state
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    slotIndex: number | null; // null means adding a new country
  }>({ isOpen: false, slotIndex: null });

  // Update URL search params when selection changes
  const updateUrl = useCallback(
    (codes: string[]) => {
      const params = new URLSearchParams();
      codes.forEach((c, i) => params.set(`c${i + 1}`, c));
      router.replace(`/compare?${params.toString()}`, { scroll: false });
    },
    [router]
  );

  // Load profiles
  useEffect(() => {
    let isMounted = true;

    // Asynchronous enrichments
    Promise.all(selectedCodes.map((code) => getCountryProfile(code)))
      .then((enrichedList) => {
        if (!isMounted) return;
        const valid = enrichedList.filter((p): p is CountryProfile => p !== null);
        setProfiles(valid);
        setIsLoading(false);
      })
      .catch(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCodes]);

  const handleSelectCountry = (newCode: string) => {
    const code = newCode.toUpperCase();
    setIsLoading(true);
    if (modalState.slotIndex !== null) {
      // Replace existing slot
      const updated = [...selectedCodes];
      updated[modalState.slotIndex] = code;
      const baseline = getBaselineProfile(code);
      if (baseline) {
        setProfiles((prev) => {
          const next = [...prev];
          next[modalState.slotIndex!] = baseline;
          return next;
        });
      }
      setSelectedCodes(updated);
      updateUrl(updated);
    } else {
      // Append new slot (max 3)
      if (selectedCodes.length < 3 && !selectedCodes.includes(code)) {
        const updated = [...selectedCodes, code];
        const baseline = getBaselineProfile(code);
        if (baseline) {
          setProfiles((prev) => [...prev, baseline]);
        }
        setSelectedCodes(updated);
        updateUrl(updated);
      }
    }
    setModalState({ isOpen: false, slotIndex: null });
  };

  const handleRemoveSlot = (index: number) => {
    if (selectedCodes.length <= 2) return;
    const updated = selectedCodes.filter((_, i) => i !== index);
    setProfiles((prev) => prev.filter((_, i) => i !== index));
    setSelectedCodes(updated);
    updateUrl(updated);
  };

  const handleApplyPreset = (codes: string[]) => {
    setIsLoading(true);
    const baselines = codes.map((c) => getBaselineProfile(c)).filter(Boolean) as CountryProfile[];
    setProfiles(baselines);
    setSelectedCodes(codes);
    updateUrl(codes);
  };

  const numericMetrics = COMPARISON_METRICS.filter((m) => m.isNumeric);

  return (
    <div className="w-full min-h-screen bg-[#070B14] text-[#E8EEF7] pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col gap-8">
      {/* Studio Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--color-border)]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-mono uppercase tracking-wider text-[#55D6E8] px-2 py-0.5 rounded bg-[#152236] border border-[#55D6E8]/30">
              Comparison Studio
            </span>
            <span className="text-xs text-[#94A3B8]">Multi-Country Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#E8EEF7]">
            Side-by-Side Country Comparison
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] max-w-2xl mt-1">
            Compare demographic, economic, and geographic indicators with synchronized World Bank statistics, standardized units, and honest provenance tracking.
          </p>
        </div>

        {/* Preset Comparison Buttons */}
        <div className="flex flex-col items-start md:items-end gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8]">
            Popular Comparisons:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_COMPARISONS.map((p) => (
              <button
                key={p.label}
                onClick={() => handleApplyPreset(p.codes)}
                className="px-2.5 py-1 rounded-[var(--radius-md)] bg-[#101B2C] hover:bg-[#152236] border border-[var(--color-border)] hover:border-[#55D6E8]/40 text-xs text-[#E8EEF7] transition-all"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Country Selection Header Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {selectedCodes.map((code, index) => {
          const profile = profiles.find((p) => p.record.code === code);
          const record = profile?.record;

          return (
            <div
              key={code}
              className="ws-panel p-4 sm:p-5 rounded-[var(--radius-xl)] bg-[#101B2C] border border-[var(--color-border)] shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col justify-between relative group hover:border-[#55D6E8]/40 transition-all"
            >
              {/* Slot Actions Top Bar */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--color-border)]">
                <span className="text-[10px] font-mono uppercase text-[#55D6E8]">
                  Country {index + 1}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setModalState({ isOpen: true, slotIndex: index })}
                    className="px-2 py-0.5 rounded bg-[#152236] hover:bg-[#2BA8B8]/20 text-[10px] text-[#94A3B8] hover:text-[#55D6E8] border border-[var(--color-border)] transition-colors"
                    title="Change Country"
                  >
                    Change
                  </button>

                  {selectedCodes.length > 2 && (
                    <button
                      onClick={() => handleRemoveSlot(index)}
                      className="px-2 py-0.5 rounded bg-[#152236] hover:bg-[#EF4444]/20 text-[10px] text-[#94A3B8] hover:text-[#EF4444] border border-[var(--color-border)] transition-colors"
                      title="Remove Slot"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Country Identity */}
              <div className="flex items-start gap-3.5 my-2">
                <span className="text-4xl filter drop-shadow">
                  {record?.flagEmoji || "🌐"}
                </span>
                <div className="overflow-hidden">
                  <h2 className="text-lg sm:text-xl font-bold text-[#E8EEF7] truncate">
                    {record?.name || code}
                  </h2>
                  <div className="text-xs text-[#94A3B8] flex items-center gap-1.5 mt-0.5">
                    <span>{record?.region || "Global"}</span>
                    <span>•</span>
                    <span className="font-mono text-[#55D6E8]">{code}</span>
                  </div>
                </div>
              </div>

              {/* Quick Summary Pill */}
              <div className="pt-3 mt-2 border-t border-[var(--color-border)] flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">
                  Capital: <strong className="text-[#E8EEF7]">{record?.capital?.[0] || "N/A"}</strong>
                </span>
                <Link
                  href={`/country/${code.toLowerCase()}`}
                  className="text-xs text-[#55D6E8] hover:underline font-medium flex items-center gap-1"
                >
                  <span>Profile</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          );
        })}

        {/* Add 3rd Country Slot (if 2 currently selected) */}
        {selectedCodes.length < 3 && (
          <button
            onClick={() => setModalState({ isOpen: true, slotIndex: null })}
            className="rounded-[var(--radius-xl)] border-2 border-dashed border-[var(--color-border)] hover:border-[#55D6E8]/60 bg-[#101B2C]/30 hover:bg-[#101B2C]/70 p-6 flex flex-col items-center justify-center gap-2 text-center transition-all group min-h-[160px]"
          >
            <div className="w-10 h-10 rounded-full bg-[#152236] group-hover:bg-[#55D6E8]/20 border border-[var(--color-border)] group-hover:border-[#55D6E8] flex items-center justify-center text-[#94A3B8] group-hover:text-[#55D6E8] text-lg transition-colors">
              +
            </div>
            <div className="text-xs sm:text-sm font-semibold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
              Add 3rd Country to Compare
            </div>
            <div className="text-[11px] text-[#94A3B8]">
              Expand comparison to a 3-way analytical matrix
            </div>
          </button>
        )}
      </div>

      {/* View Mode Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2">
        <button
          onClick={() => setActiveTab("charts")}
          className={`px-4 py-2 rounded-[var(--radius-md)] text-xs sm:text-sm font-medium transition-all ${
            activeTab === "charts"
              ? "bg-[#55D6E8]/15 text-[#55D6E8] border border-[#55D6E8]/30 shadow-[0_0_8px_rgba(85,214,232,0.2)]"
              : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
          }`}
        >
          📊 Visual Comparative Charts
        </button>

        <button
          onClick={() => setActiveTab("table")}
          className={`px-4 py-2 rounded-[var(--radius-md)] text-xs sm:text-sm font-medium transition-all ${
            activeTab === "table"
              ? "bg-[#55D6E8]/15 text-[#55D6E8] border border-[#55D6E8]/30 shadow-[0_0_8px_rgba(85,214,232,0.2)]"
              : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
          }`}
        >
          📋 Complete Matrix Table
        </button>

        <button
          onClick={() => setActiveTab("sources")}
          className={`px-4 py-2 rounded-[var(--radius-md)] text-xs sm:text-sm font-medium transition-all ${
            activeTab === "sources"
              ? "bg-[#55D6E8]/15 text-[#55D6E8] border border-[#55D6E8]/30 shadow-[0_0_8px_rgba(85,214,232,0.2)]"
              : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
          }`}
        >
          🔍 Provenance & Methodology
        </button>

        {isLoading && (
          <span className="ml-auto text-[11px] font-mono text-[#55D6E8] flex items-center gap-1.5 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#55D6E8]" />
            Updating Statistics...
          </span>
        )}
      </div>

      {/* Tab 1: Visual Comparative Bar Charts */}
      {activeTab === "charts" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {numericMetrics.map((m) => (
              <ComparisonBarChart
                key={m.id}
                metric={m}
                profiles={profiles}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Full Matrix Table */}
      {activeTab === "table" && (
        <div className="animate-fadeIn">
          <ComparisonTable profiles={profiles} />
        </div>
      )}

      {/* Tab 3: Sources & Methodology */}
      {activeTab === "sources" && (
        <div className="ws-card p-6 rounded-[var(--radius-xl)] bg-[#101B2C] border border-[var(--color-border)] space-y-4 animate-fadeIn">
          <h3 className="text-base font-bold text-[#E8EEF7]">Data Provenance & Alignment Rules</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            All numerical indicators are extracted directly from official international statistical databases. In accordance with the WorldSphere Data Standards:
          </p>
          <ul className="space-y-2 text-xs text-[#E8EEF7]/90 list-disc list-inside">
            <li>
              <strong>World Bank Open Data:</strong> GDP, GDP per capita, total population, and life expectancy at birth. When a country has not reported data for the current reporting cycle, the latest verified year is cited or the metric is explicitly marked as unavailable.
            </li>
            <li>
              <strong>No False Zeros:</strong> Missing values are never filled with zero, ensuring comparisons do not misrepresent non-reporting or territory economies.
            </li>
            <li>
              <strong>Unit Normalization:</strong> GDP values are normalized to current US dollars ($) for nominal comparability.
            </li>
            <li>
              <strong>Geographic Boundaries:</strong> Land area figures derive from Natural Earth spatial polygons and ISO 3166-1 boundaries.
            </li>
          </ul>
        </div>
      )}

      {/* Country Selector Modal */}
      <CountrySelectorModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ isOpen: false, slotIndex: null })}
        onSelect={handleSelectCountry}
        excludeCodes={selectedCodes}
        title={
          modalState.slotIndex !== null
            ? `Change Country ${modalState.slotIndex + 1}`
            : "Add 3rd Country to Compare"
        }
      />
    </div>
  );
}
