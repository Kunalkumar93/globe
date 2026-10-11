"use client";

import React, { useState, useEffect } from "react";
import AppHeader from "@/components/layout/AppHeader";
import CountryHero from "./CountryHero";
import CountryQuickStats from "./CountryQuickStats";
import CountryOverview from "./CountryOverview";
import CountryEconomy from "./CountryEconomy";
import CountryMediaGallery from "./CountryMediaGallery";
import CountrySources from "./CountrySources";
import type { CountryProfile } from "@/types/country";
import { getCountryProfile } from "@/lib/country-data";

interface CountryWorkspaceViewProps {
  profile: CountryProfile;
}

export default function CountryWorkspaceView({
  profile: initialProfile,
}: CountryWorkspaceViewProps) {
  const [profile, setProfile] = useState<CountryProfile>(initialProfile);
  const [activeTab, setActiveTab] = useState<
    "overview" | "economy" | "media" | "sources"
  >("overview");

  // Keep state in sync when switching between countries via navigation
  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  // Asynchronously fetch full enrichment in the background without blocking render
  useEffect(() => {
    if (!profile.isEnriched) {
      let isMounted = true;
      getCountryProfile(profile.record.code).then((enriched) => {
        if (isMounted && enriched) {
          setProfile(enriched);
        }
      });
      return () => {
        isMounted = false;
      };
    }
  }, [profile.record.code, profile.isEnriched]);

  const { record, fallbackSummary, wiki, indicators, media } = profile;

  const tabs = [
    { id: "overview", label: "Overview", icon: "📖" },
    { id: "economy", label: "Economy & Indicators", icon: "📊" },
    { id: "media", label: "Media & Sights", icon: "📷", count: media.length },
    { id: "sources", label: "Sources & Licenses", icon: "📜" },
  ];

  return (
    <div className="min-h-screen bg-[#070B14] text-[#E8EEF7] flex flex-col">
      {/* Top Application Header */}
      <AppHeader />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 pt-20 pb-16 flex flex-col gap-6 md:gap-8">
        {/* Country Hero */}
        <CountryHero country={record} wikiUrl={wiki?.articleUrl} />

        {/* Quick Statistics Grid */}
        <CountryQuickStats country={record} indicators={indicators} />

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-[var(--radius-md)] text-xs md:text-sm font-medium transition-all shrink-0 focus:outline-none ${
                  isActive
                    ? "bg-[#55D6E8]/15 text-[#55D6E8] border border-[#55D6E8]/30 shadow-[0_0_12px_rgba(85,214,232,0.2)]"
                    : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]/40"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-[#152236] text-[#94A3B8]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tab Panel */}
        <div className="transition-opacity duration-200">
          {activeTab === "overview" && (
            <CountryOverview
              countryName={record.name}
              fallbackSummary={fallbackSummary}
              wiki={wiki}
              wikiUrl={record.wikiUrl}
            />
          )}

          {activeTab === "economy" && (
            <CountryEconomy
              countryCode={record.code}
              countryName={record.name}
              indicators={indicators}
            />
          )}

          {activeTab === "media" && (
            <CountryMediaGallery
              countryName={record.name}
              media={media}
            />
          )}

          {activeTab === "sources" && (
            <CountrySources country={record} />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[var(--color-border)] py-6 px-4 md:px-8 text-center text-xs text-[#94A3B8] bg-[#070B14]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono">
            <span className="text-[#55D6E8]">WorldSphere 3D Explorer</span>
            <span>•</span>
            <span>Hybrid Data Engine</span>
          </div>
          <div>
            Data sourced under open-access licenses from World Bank, Wikimedia, Natural Earth & ISO.
          </div>
        </div>
      </footer>
    </div>
  );
}
