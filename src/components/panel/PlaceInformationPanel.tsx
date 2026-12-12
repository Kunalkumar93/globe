"use client";

import React, { useState } from "react";
import type { CountryProfile } from "@/types/country";
import {
  getNationalIdentity,
  getCuratedPlacesForCountry,
} from "@/lib/curated-places";
import { useExploreStore } from "@/lib/explore-store";
import { useSavedStore } from "@/lib/saved-store";
import {
  useLiveLocalTime,
  getCountryTimezones,
  formatTimezoneCity,
} from "@/lib/timezone-service";

function CityTimeBadge({ timezone }: { timezone?: string }) {
  const time = useLiveLocalTime(timezone || "UTC");
  if (!time.isMounted) return null;
  return (
    <div className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#070B14]/85 backdrop-blur-md border border-[#55D6E8]/30 text-[#55D6E8] shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
      <span>{time.isDaytime ? "☀️" : "🌙"}</span>
      <span>{time.time24}</span>
      <span className="text-[#94A3B8]">{time.timeZoneAbbr}</span>
    </div>
  );
}

interface PlaceInformationPanelProps {
  profile: CountryProfile;
  onClose: () => void;
}

export default function PlaceInformationPanel({
  profile,
  onClose,
}: PlaceInformationPanelProps) {
  const {
    activeTab,
    setActiveTab,
    selectedPlace,
    selectPlace,
    clearSelectedPlace,
    focusCountryOnGlobe,
    isLoadingProfile,
  } = useExploreStore();

  const { record, fallbackSummary, wiki, indicators, media } = profile;
  const identity = getNationalIdentity(record.code);
  const curatedItems = getCuratedPlacesForCountry(record.code);

  const countryZones =
    record.timezones && record.timezones.length > 0
      ? record.timezones
      : getCountryTimezones(record.code);

  const [selectedZone, setSelectedZone] = useState<string>("");

  const activeZone =
    selectedPlace?.timezone ||
    (selectedZone && countryZones.includes(selectedZone) ? selectedZone : countryZones[0]) ||
    "UTC";

  const liveTime = useLiveLocalTime(activeZone);

  const { isSaved: checkIsSaved, toggleSaveCountry, tours, addStop } = useSavedStore();
  const isSaved = checkIsSaved(`country:${record.code}`);

  const [isPlayingAnthem, setIsPlayingAnthem] = useState(false);
  const [photoSlideIndex, setPhotoSlideIndex] = useState(0);

  const handleToggleSave = () => {
    toggleSaveCountry(record);
  };

  const isTravelList = tours.some((t) =>
    t.stops.some((s) => s.countryCode === record.code)
  );

  const handleToggleTravelList = () => {
    if (tours.length > 0) {
      const tour = tours[0];
      const hasStop = tour.stops.some((s) => s.countryCode === record.code);
      if (!hasStop) {
        addStop(tour.id, {
          id: `stop-${record.code}-${Date.now()}`,
          itemId: `country:${record.code}`,
          title: record.name,
          countryCode: record.code,
          flagEmoji: record.flagEmoji || "🌐",
          coordinates: record.coordinates || { lat: 0, lon: 0 },
          notes: record.region || "Sovereign Nation",
        });
      }
    }
  };

  // Indicators normalization
  const gdp = indicators["NY.GDP.MKTP.CD"];
  const gdpPerCapita = indicators["NY.GDP.PCAP.CD"];
  const lifeExp = indicators["SP.DYN.LE00.IN"];
  const wbPop = indicators["SP.POP.TOTL"];

  const displayPop = wbPop?.value ?? record.population;
  const popFormatted = displayPop
    ? displayPop >= 1e9
      ? `${(displayPop / 1e9).toFixed(1)}B`
      : displayPop >= 1e6
      ? `${(displayPop / 1e6).toFixed(1)}M`
      : displayPop.toLocaleString()
    : "N/A";

  const gdpFormatted = gdp?.value
    ? gdp.value >= 1e12
      ? `$${(gdp.value / 1e12).toFixed(1)}T`
      : gdp.value >= 1e9
      ? `$${(gdp.value / 1e9).toFixed(1)}B`
      : `$${Math.round(gdp.value).toLocaleString()}`
    : "N/A";

  const gdpPerCapitaFormatted = gdpPerCapita?.value
    ? `$${Math.round(gdpPerCapita.value).toLocaleString()}`
    : "N/A";

  const lifeExpFormatted = lifeExp?.value
    ? `${lifeExp.value.toFixed(1)} years`
    : "N/A";

  // Gallery photos — avoid generic third-country fallback photos and prefer sized thumbnails
  const wikiPhotoUrl =
    wiki?.thumbnail?.url &&
    !/flag|coat|emblem|seal|locator|map|\.svg/i.test(wiki.thumbnail.url)
      ? wiki.thumbnail.url
      : null;

  const curatedHero =
    curatedItems.find((p) => p.category === "landmark") ||
    curatedItems.find((p) => p.category === "city") ||
    curatedItems[0];

  const gallerySlides: Array<{ url: string; title: string }> = [];
  const seenGalleryUrls = new Set<string>();
  const addSlide = (url: string | undefined | null, title: string) => {
    if (!url || seenGalleryUrls.has(url)) return;
    seenGalleryUrls.add(url);
    gallerySlides.push({ url, title });
  };

  if (curatedHero) {
    addSlide(curatedHero.imageUrl, curatedHero.name);
  }
  for (const m of media) {
    addSlide(m.url || m.thumbUrl, m.title || `${record.name} Visual`);
  }
  for (const c of curatedItems) {
    addSlide(c.imageUrl, c.name);
  }
  if (wikiPhotoUrl) {
    addSlide(wikiPhotoUrl, `${record.name} Overview`);
  }

  const heroImage = gallerySlides[0]?.url || null;
  const activeSlide =
    gallerySlides.length > 0
      ? gallerySlides[photoSlideIndex % gallerySlides.length]
      : null;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "facts", label: "Facts & Stats" },
    { id: "culture", label: "Culture" },
    { id: "cities", label: "Cities" },
    { id: "landmarks", label: "Landmarks" },
    { id: "cuisine", label: "Cuisine" },
    { id: "travel", label: "Travel" },
    { id: "sources", label: "Sources" },
  ];

  // Filter curated items by tab
  const cities = curatedItems.filter((p) => p.category === "city");
  const landmarks = curatedItems.filter((p) => p.category === "landmark");
  const cuisine = curatedItems.filter((p) => p.category === "cuisine");

  return (
    <div className="w-full h-full bg-[#070B14] text-[#E8EEF7] flex flex-col overflow-y-auto border-l border-[var(--color-border)] shadow-[-8px_0_32px_rgba(0,0,0,0.6)]">
      {/* Top Bar with "< Back to globe" action */}
      <div className="sticky top-0 z-30 px-6 py-3.5 bg-[#070B14]/90 backdrop-blur-md border-b border-[var(--color-border)] flex items-center justify-between">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-[#55D6E8] transition-colors group focus:outline-none"
        >
          <span className="text-sm group-hover:-translate-x-1 transition-transform">
            ‹
          </span>
          <span>Back to globe</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#152236] text-[#55D6E8] border border-[#55D6E8]/30">
            {record.code}
          </span>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7] transition-colors"
            title="Close Panel"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Selected Place Context Modal (If City / Landmark clicked) */}
      {selectedPlace && (
        <div className="mx-6 mt-4 p-4 rounded-[var(--radius-lg)] bg-[#152236] border border-[#55D6E8]/50 shadow-[0_4px_20px_rgba(85,214,232,0.15)] animate-fadeIn">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#55D6E8]">
                  {selectedPlace.type}
                </span>
                <span className="text-xs text-[#94A3B8]">•</span>
                <span className="text-xs text-[#94A3B8]">{record.name}</span>
              </div>
              <h3 className="text-lg font-bold text-[#E8EEF7] mt-0.5">
                {selectedPlace.name}
              </h3>
              {liveTime.isMounted && (
                <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-[#55D6E8]">
                  <span>{liveTime.isDaytime ? "☀️" : "🌙"}</span>
                  <span className="font-bold">{liveTime.timeWithSeconds}</span>
                  <span className="text-[#94A3B8]">{liveTime.timeZoneAbbr}</span>
                  {selectedPlace.timezone && (
                    <span className="text-[10px] text-[#94A3B8]">
                      • {formatTimezoneCity(selectedPlace.timezone)}
                    </span>
                  )}
                  {liveTime.relativeDiffString && (
                    <span className="text-[10px] text-[#94A3B8]">
                      ({liveTime.relativeDiffString})
                    </span>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={clearSelectedPlace}
              className="text-xs text-[#94A3B8] hover:text-[#E8EEF7]"
            >
              ✕ Close
            </button>
          </div>

          {selectedPlace.imageUrl && (
            <div className="w-full h-36 rounded-[var(--radius-md)] overflow-hidden mt-3 bg-[#070B14]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedPlace.imageUrl}
                alt={selectedPlace.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {selectedPlace.description && (
            <p className="text-xs leading-relaxed text-[#E8EEF7]/90 mt-3">
              {selectedPlace.description}
            </p>
          )}

          {selectedPlace.coordinates && (
            <div className="mt-3 pt-2 border-t border-[var(--color-border)] flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#94A3B8]">
                {selectedPlace.coordinates.lat.toFixed(2)}°, {selectedPlace.coordinates.lon.toFixed(2)}°
              </span>
              <button
                onClick={() => focusCountryOnGlobe(record.code)}
                className="text-xs text-[#55D6E8] hover:underline font-medium"
              >
                Focus on Globe →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Panel Content */}
      <div className="p-6 flex flex-col gap-6">
        {/* SECTION 1 — Country Hero with Cinematic Visual */}
        <div className="relative rounded-[var(--radius-xl)] overflow-hidden border border-[var(--color-border)] shadow-[0_8px_32px_rgba(0,0,0,0.5)] bg-[#101B2C]">
          <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#0A1322]">
            {heroImage ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={heroImage}
                alt={record.name}
                className="w-full h-full object-cover filter brightness-95 transition-opacity duration-300"
              />
            ) : isLoadingProfile ? (
              <div className="w-full h-full ws-skeleton flex items-center justify-center">
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#94A3B8]">
                  Loading {record.name} imagery...
                </span>
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src="/textures/earth-blue-marble.jpg"
                alt={`${record.name} geographic backdrop`}
                className="w-full h-full object-cover filter brightness-50 saturate-125"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/40 to-transparent" />

            {/* Save & Travel List Controls on Hero */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                onClick={handleToggleSave}
                className={`px-3 py-1.5 rounded-[var(--radius-md)] backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isSaved
                    ? "bg-[#FBBF24]/20 border border-[#FBBF24] text-[#FBBF24]"
                    : "bg-[#070B14]/70 border border-white/20 text-[#E8EEF7] hover:border-white/40"
                }`}
              >
                <span>{isSaved ? "★" : "♡"}</span>
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>

              <button
                onClick={handleToggleTravelList}
                className={`px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isTravelList
                    ? "bg-[#4ADE80] text-[#070B14]"
                    : "bg-[#55D6E8] text-[#070B14] hover:bg-[#7AE4F2] shadow-[0_0_12px_rgba(85,214,232,0.3)]"
                }`}
              >
                <span>{isTravelList ? "✓" : "+"}</span>
                <span>{isTravelList ? "In Travel List" : "Add to Travel List"}</span>
              </button>
            </div>

            {/* Country Identity on Bottom of Hero */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                  {record.flagEmoji || "🌐"}
                </span>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#E8EEF7] tracking-tight">
                    {record.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {identity.nativeNameVariant && (
                      <span className="text-xs text-[#94A3B8] font-medium">
                        {identity.nativeNameVariant}
                      </span>
                    )}
                    {liveTime.isMounted && (
                      <span className="flex items-center gap-1.5 text-[11px] font-mono px-2 py-0.5 rounded bg-[#070B14]/85 text-[#55D6E8] border border-[#55D6E8]/30 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                        <span>{liveTime.isDaytime ? "☀️" : "🌙"}</span>
                        <span className="font-bold">{liveTime.time24}</span>
                        <span className="text-[#94A3B8]">{liveTime.timeZoneAbbr}</span>
                        {countryZones.length > 1 && (
                          <span className="text-[10px] text-[#FBBF24]">
                            • {formatTimezoneCity(activeZone)}
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#101B2C]">
            <p className="text-xs sm:text-sm text-[#E8EEF7]/90 leading-relaxed font-normal">
              {wiki?.extract
                ? `${wiki.extract.slice(0, 180)}...`
                : fallbackSummary}
            </p>
          </div>
        </div>

        {/* SECTION 2 — Navigation Tabs */}
        <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] pb-2 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-medium transition-all shrink-0 focus:outline-none ${
                  isActive
                    ? "bg-[#55D6E8]/15 text-[#55D6E8] border border-[#55D6E8]/30 shadow-[0_0_8px_rgba(85,214,232,0.2)]"
                    : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]/50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* SECTION 3 — OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="flex flex-col gap-6 animate-fadeIn">
            {/* Key Facts & Location Split Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Key Facts Card */}
              <div className="ws-card p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--color-border)]">
                  <h3 className="text-sm font-bold text-[#E8EEF7]">Key Facts</h3>
                  <span className="text-[10px] font-mono text-[#55D6E8]">Verified</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>🏛️</span> Capital
                    </span>
                    <span className="font-medium text-[#E8EEF7]">
                      {record.capital?.[0] || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>🌍</span> Continent
                    </span>
                    <span className="font-medium text-[#E8EEF7]">{record.region}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>📍</span> Region
                    </span>
                    <span className="font-medium text-[#E8EEF7]">
                      {record.subregion || record.region}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>👥</span> Population
                    </span>
                    <span className="font-medium text-[#E8EEF7]">
                      {displayPop?.toLocaleString() || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>📐</span> Area
                    </span>
                    <span className="font-medium text-[#E8EEF7]">
                      {record.areaKm2 ? `${record.areaKm2.toLocaleString()} km²` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>💵</span> Currency
                    </span>
                    <span className="font-medium text-[#E8EEF7] truncate max-w-[140px]">
                      {record.currencies?.[0]
                        ? `${record.currencies[0].name} (${record.currencies[0].code})`
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>🗣️</span> Primary Language
                    </span>
                    <span className="font-medium text-[#E8EEF7]">
                      {record.languages?.[0] || "N/A"}
                    </span>
                  </div>
                  <div className="flex flex-col py-1.5 border-t border-[var(--color-border)]/50 pt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[#94A3B8] flex items-center gap-1.5">
                        <span>🕒</span> Local Time
                      </span>
                      <span className="font-semibold text-[#55D6E8] font-mono text-xs flex items-center gap-1">
                        <span>{liveTime.isMounted && (liveTime.isDaytime ? "☀️" : "🌙")}</span>
                        <span>{liveTime.isMounted ? liveTime.timeWithSeconds : "Loading..."}</span>
                        <span className="text-[#94A3B8] text-[10px]">{liveTime.timeZoneAbbr}</span>
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-[#94A3B8] mt-1 font-mono">
                      <span>{activeZone}</span>
                      <span>{liveTime.utcOffset} {liveTime.relativeDiffString ? `• ${liveTime.relativeDiffString}` : ""}</span>
                    </div>

                    {countryZones.length > 1 && (
                      <div className="mt-2 pt-1.5 border-t border-[var(--color-border)]/30">
                        <div className="text-[10px] text-[#94A3B8] mb-1 flex items-center justify-between">
                          <span>Multiple Zones ({countryZones.length}):</span>
                          <span className="text-[#55D6E8] font-mono">{formatTimezoneCity(activeZone)}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {countryZones.slice(0, 8).map((z) => {
                            const isCurrent = activeZone === z;
                            const cityName = formatTimezoneCity(z);
                            return (
                              <button
                                key={z}
                                onClick={() => setSelectedZone(z)}
                                className={`text-[10px] px-2 py-0.5 rounded font-mono transition-all ${
                                  isCurrent
                                    ? "bg-[#55D6E8] text-[#070B14] font-bold shadow-[0_0_8px_rgba(85,214,232,0.4)]"
                                    : "bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#1E2E48]"
                                }`}
                              >
                                {cityName}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-[#94A3B8] flex items-center gap-1.5">
                      <span>🌐</span> Internet TLD
                    </span>
                    <span className="font-medium text-[#55D6E8] font-mono">
                      .{record.alpha2.toLowerCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Location Card */}
              <div className="ws-card p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--color-border)]">
                    <h3 className="text-sm font-bold text-[#E8EEF7]">Location</h3>
                    <span className="text-[10px] font-mono text-[#94A3B8]">
                      {record.coordinates?.lat.toFixed(1)}°, {record.coordinates?.lon.toFixed(1)}°
                    </span>
                  </div>

                  <div className="relative h-32 rounded-[var(--radius-md)] overflow-hidden bg-[#070B14] border border-[var(--color-border)] flex items-center justify-center group">
                    {/* Stylized Satellite Inset Graphic */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/textures/earth-blue-marble.jpg"
                      alt="Location preview"
                      className="w-full h-full object-cover filter brightness-75 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-[#55D6E8]/10" />
                    <div className="absolute flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-[#55D6E8]/30 border-2 border-[#55D6E8] animate-ping" />
                      <span className="text-[10px] font-mono font-bold text-[#55D6E8] px-2 py-0.5 rounded bg-[#070B14]/90 border border-[#55D6E8]/40 -mt-3">
                        {record.name}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#94A3B8] leading-relaxed mt-3">
                    {record.name} is situated in {record.subregion || record.region}. Total land area encompasses approximately {record.areaKm2 ? record.areaKm2.toLocaleString() : "N/A"} square kilometers.
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--color-border)]">
                  <button
                    onClick={() => focusCountryOnGlobe(record.code)}
                    className="text-xs text-[#55D6E8] hover:underline font-semibold flex items-center gap-1.5"
                  >
                    <span>View on interactive globe</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>

            {/* SECTION 4 — Statistical Cards (4 in a row matching mockup) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="ws-card p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#55D6E8]/15 border border-[#55D6E8]/30 flex items-center justify-center text-lg text-[#55D6E8] shrink-0">
                  👥
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#E8EEF7]">
                    {popFormatted}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-mono">
                    Population ({wbPop?.year || 2024})
                  </div>
                </div>
              </div>

              <div className="ws-card p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#4ADE80]/15 border border-[#4ADE80]/30 flex items-center justify-center text-lg text-[#4ADE80] shrink-0">
                  📈
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#E8EEF7]">
                    {gdpFormatted}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-mono">
                    GDP Nominal ({gdp?.year || 2024})
                  </div>
                </div>
              </div>

              <div className="ws-card p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FBBF24]/15 border border-[#FBBF24]/30 flex items-center justify-center text-lg text-[#FBBF24] shrink-0">
                  🪙
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#E8EEF7]">
                    {gdpPerCapitaFormatted}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-mono">
                    GDP per Capita ({gdpPerCapita?.year || 2024})
                  </div>
                </div>
              </div>

              <div className="ws-card p-3.5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EC4899]/15 border border-[#EC4899]/30 flex items-center justify-center text-lg text-[#EC4899] shrink-0">
                  ❤️
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#E8EEF7]">
                    {lifeExpFormatted}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-mono">
                    Life Expectancy ({lifeExp?.year || 2024})
                  </div>
                </div>
              </div>
            </div>

            {/* About Country Section with Slide Visual (Matching Mockup) */}
            <div className="ws-panel p-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div>
                <h3 className="text-base font-bold text-[#E8EEF7] mb-2">
                  About {record.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#E8EEF7]/90 leading-relaxed font-normal">
                  {wiki?.extract || fallbackSummary}
                </p>
                <div className="mt-4">
                  <a
                    href={
                      wiki?.articleUrl ||
                      `https://en.wikipedia.org/wiki/${encodeURIComponent(record.name)}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#55D6E8] hover:underline font-semibold flex items-center gap-1"
                  >
                    <span>Read more on Wikipedia</span>
                    <span>→</span>
                  </a>
                </div>
              </div>

              {/* Visual Card with Slider */}
              <div className="relative rounded-[var(--radius-lg)] overflow-hidden border border-[var(--color-border)] bg-[#070B14]">
                <div className="relative h-44 sm:h-52 w-full">
                  {activeSlide ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={activeSlide.url}
                      alt={activeSlide.title}
                      className="w-full h-full object-cover"
                    />
                  ) : isLoadingProfile ? (
                    <div className="w-full h-full ws-skeleton" />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/textures/earth-blue-marble.jpg"
                      alt={`${record.name} geographic preview`}
                      className="w-full h-full object-cover filter brightness-50"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-transparent to-transparent" />

                  {/* Slider Arrows */}
                  {gallerySlides.length > 1 && (
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10">
                      <button
                        onClick={() =>
                          setPhotoSlideIndex(
                            (prev) => (prev - 1 + gallerySlides.length) % gallerySlides.length
                          )
                        }
                        className="w-6 h-6 rounded-full bg-[#070B14]/80 text-[#E8EEF7] hover:text-[#55D6E8] text-xs flex items-center justify-center border border-white/20"
                      >
                        ‹
                      </button>
                      <button
                        onClick={() =>
                          setPhotoSlideIndex((prev) => (prev + 1) % gallerySlides.length)
                        }
                        className="w-6 h-6 rounded-full bg-[#070B14]/80 text-[#E8EEF7] hover:text-[#55D6E8] text-xs flex items-center justify-center border border-white/20"
                      >
                        ›
                      </button>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 text-[11px] text-[#E8EEF7] font-medium drop-shadow pr-16 truncate">
                    {activeSlide?.title || `${record.name} Geographic View`}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row Cards (Flag, Emblem, Anthem, Sources matching mockup) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Flag Card */}
              <div className="ws-card p-3 text-center flex flex-col items-center justify-between min-h-[90px]">
                <span className="text-[10px] font-mono uppercase text-[#94A3B8]">Flag</span>
                <span className="text-3xl filter drop-shadow my-1">
                  {record.flagEmoji || "🌐"}
                </span>
                <span className="text-[10px] text-[#94A3B8] truncate max-w-full">
                  {record.name}
                </span>
              </div>

              {/* Emblem Card */}
              <div className="ws-card p-3 text-center flex flex-col items-center justify-between min-h-[90px]">
                <span className="text-[10px] font-mono uppercase text-[#94A3B8]">Emblem</span>
                <span className="text-3xl filter drop-shadow my-1">
                  {identity.emblemEmoji || "🏵️"}
                </span>
                <span className="text-[10px] text-[#94A3B8] truncate max-w-full" title={identity.emblemName}>
                  {identity.emblemName || "Coat of Arms"}
                </span>
              </div>

              {/* National Anthem Card */}
              <div className="ws-card p-3 flex flex-col justify-between min-h-[90px]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#94A3B8]">
                    National Anthem
                  </span>
                  <button
                    onClick={() => setIsPlayingAnthem(!isPlayingAnthem)}
                    className="w-6 h-6 rounded-full bg-[#55D6E8] text-[#070B14] flex items-center justify-center text-[10px] font-bold hover:scale-105 transition-transform"
                    title={isPlayingAnthem ? "Pause" : "Play Anthem"}
                  >
                    {isPlayingAnthem ? "❚❚" : "▶"}
                  </button>
                </div>
                <div className="mt-1">
                  <div className="text-xs font-semibold text-[#E8EEF7] truncate">
                    {identity.anthemTitle}
                  </div>
                  {identity.anthemNativeTitle && (
                    <div className="text-[10px] text-[#94A3B8]">
                      {identity.anthemNativeTitle}
                    </div>
                  )}
                </div>
              </div>

              {/* Sources Card */}
              <div className="ws-card p-3 flex flex-col justify-between min-h-[90px]">
                <span className="text-[10px] font-mono uppercase text-[#94A3B8]">Sources</span>
                <div className="flex flex-col gap-1 text-[10px]">
                  <a
                    href={`https://en.wikipedia.org/wiki/${encodeURIComponent(record.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#55D6E8] hover:underline flex items-center justify-between"
                  >
                    <span>Wikipedia</span>
                    <span>↗</span>
                  </a>
                  <a
                    href={`https://data.worldbank.org/country/${record.code.toLowerCase()}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#55D6E8] hover:underline flex items-center justify-between"
                  >
                    <span>World Bank</span>
                    <span>↗</span>
                  </a>
                  <a
                    href="https://commons.wikimedia.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#55D6E8] hover:underline flex items-center justify-between"
                  >
                    <span>Wikimedia</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4 — FACTS & STATS TAB */}
        {activeTab === "facts" && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-[#E8EEF7]">Comprehensive Statistical Indicators</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(indicators).map((ind) => (
                <div key={ind.indicatorId} className="ws-card p-4 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-[#94A3B8]">{ind.label}</div>
                    <div className="text-lg font-bold text-[#E8EEF7] mt-1">
                      {!ind.isMissing && ind.value !== null
                        ? ind.unit === "USD"
                          ? `$${Math.round(ind.value).toLocaleString()}`
                          : `${ind.value.toLocaleString()} ${ind.unit}`
                        : "Indicator not reported"}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--color-border)] text-[10px] text-[#94A3B8] font-mono">
                    <span>Year: {ind.year || "N/A"}</span>
                    <span>{ind.source}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 5 — CITIES TAB */}
        {activeTab === "cities" && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#E8EEF7]">Major Cities & Metropolises</h3>
              <span className="text-xs text-[#94A3B8]">{cities.length} featured</span>
            </div>

            {cities.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#94A3B8] ws-card">
                Capital: {record.capital?.join(", ")}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cities.map((city) => (
                  <div
                    key={city.id}
                    onClick={() =>
                      selectPlace({
                        type: "city",
                        id: city.id,
                        name: city.name,
                        countryCode: record.code,
                        description: city.summary,
                        imageUrl: city.imageUrl,
                        coordinates: city.coordinates,
                        timezone: city.timezone,
                      })
                    }
                    className="ws-card p-3 rounded-[var(--radius-lg)] cursor-pointer hover:border-[#55D6E8]/50 transition-all group"
                  >
                    <div className="relative h-32 rounded-[var(--radius-md)] overflow-hidden bg-[#070B14]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={city.imageUrl}
                        alt={city.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {city.highlight && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#070B14]/80 text-[#55D6E8] text-[10px] font-mono border border-[#55D6E8]/30">
                          {city.highlight}
                        </span>
                      )}
                      {city.timezone && (
                        <div className="absolute top-2 right-2">
                          <CityTimeBadge timezone={city.timezone} />
                        </div>
                      )}
                    </div>
                    <div className="mt-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
                          {city.name}
                        </h4>
                        {city.nativeName && (
                          <span className="text-[10px] text-[#94A3B8]">
                            {city.nativeName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#94A3B8] line-clamp-2 mt-1">
                        {city.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECTION 6 — LANDMARKS TAB */}
        {activeTab === "landmarks" && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#E8EEF7]">Iconic Landmarks & Natural Wonders</h3>
              <span className="text-xs text-[#94A3B8]">{landmarks.length} highlights</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {landmarks.map((l) => (
                <div
                  key={l.id}
                  onClick={() =>
                    selectPlace({
                      type: "landmark",
                      id: l.id,
                      name: l.name,
                      countryCode: record.code,
                      description: l.summary,
                      imageUrl: l.imageUrl,
                      coordinates: l.coordinates,
                    })
                  }
                  className="ws-card p-3 rounded-[var(--radius-lg)] cursor-pointer hover:border-[#55D6E8]/50 transition-all group"
                >
                  <div className="relative h-36 rounded-[var(--radius-md)] overflow-hidden bg-[#070B14]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={l.imageUrl}
                      alt={l.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {l.highlight && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#070B14]/80 text-[#55D6E8] text-[10px] font-mono border border-[#55D6E8]/30">
                        {l.highlight}
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5">
                    <h4 className="text-sm font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
                      {l.name}
                    </h4>
                    <p className="text-xs text-[#94A3B8] line-clamp-2 mt-1">
                      {l.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 7 — CUISINE TAB */}
        {activeTab === "cuisine" && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-[#E8EEF7]">Gastronomy & Traditional Dishes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cuisine.map((c) => (
                <div key={c.id} className="ws-card p-3 rounded-[var(--radius-lg)]">
                  <div className="relative h-32 rounded-[var(--radius-md)] overflow-hidden bg-[#070B14]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.imageUrl}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-2">
                    <h4 className="text-sm font-bold text-[#E8EEF7]">{c.name}</h4>
                    <p className="text-xs text-[#94A3B8] mt-1">{c.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 8 — TRAVEL & CULTURE */}
        {["travel", "culture"].includes(activeTab) && (
          <div className="ws-card p-6 text-center space-y-3 animate-fadeIn">
            <span className="text-3xl">🧭</span>
            <h3 className="text-base font-bold text-[#E8EEF7]">Travel Highlights & Cultural Insights</h3>
            <p className="text-xs text-[#94A3B8] max-w-md mx-auto">
              Explore {record.name} through curated cultural itineraries, local customs, and seasonal recommendations.
            </p>
            <button
              onClick={() => setActiveTab("landmarks")}
              className="ws-btn-primary text-xs mt-2"
            >
              Explore Iconic Landmarks →
            </button>
          </div>
        )}

        {/* SECTION 9 — SOURCES TAB */}
        {activeTab === "sources" && (
          <div className="flex flex-col gap-3 animate-fadeIn">
            <h3 className="text-sm font-bold text-[#E8EEF7]">Data Provenance & Open Licenses</h3>
            <div className="space-y-2 text-xs">
              <div className="ws-card p-3 flex justify-between items-center">
                <div>
                  <div className="font-semibold text-[#E8EEF7]">World Bank Open Data</div>
                  <div className="text-[11px] text-[#94A3B8]">GDP, GDP per capita, life expectancy, population</div>
                </div>
                <a
                  href={`https://data.worldbank.org/country/${record.code.toLowerCase()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#55D6E8] hover:underline"
                >
                  data.worldbank.org ↗
                </a>
              </div>

              <div className="ws-card p-3 flex justify-between items-center">
                <div>
                  <div className="font-semibold text-[#E8EEF7]">Wikipedia & Wikimedia Commons</div>
                  <div className="text-[11px] text-[#94A3B8]">Article summary, licensed photography (CC BY-SA / Public Domain)</div>
                </div>
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(record.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#55D6E8] hover:underline"
                >
                  wikipedia.org ↗
                </a>
              </div>

              <div className="ws-card p-3 flex justify-between items-center">
                <div>
                  <div className="font-semibold text-[#E8EEF7]">Natural Earth & ISO 3166-1</div>
                  <div className="text-[11px] text-[#94A3B8]">Country boundary polygons, ISO codes, coordinates</div>
                </div>
                <a
                  href="https://www.naturalearthdata.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#55D6E8] hover:underline"
                >
                  naturalearthdata.com ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
