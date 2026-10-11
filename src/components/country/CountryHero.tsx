"use client";

import React from "react";
import Link from "next/link";
import type { CountryRecord } from "@/types/country";

import { useSavedStore } from "@/lib/saved-store";
import { useLiveLocalTime, getPrimaryTimezone } from "@/lib/timezone-service";

interface CountryHeroProps {
  country: CountryRecord;
  wikiUrl?: string;
}

export default function CountryHero({ country, wikiUrl }: CountryHeroProps) {
  const { isSaved: checkIsSaved, toggleSaveCountry } = useSavedStore();
  const isSaved = checkIsSaved(`country:${country.code}`);

  const primaryZone = country.timezones?.[0] || getPrimaryTimezone(country.code);
  const liveTime = useLiveLocalTime(primaryZone);

  const handleToggleSave = () => {
    toggleSaveCountry(country);
  };

  const articleUrl =
    wikiUrl ||
    country.wikiUrl ||
    `https://en.wikipedia.org/wiki/${encodeURIComponent(country.name.replace(/ /g, "_"))}`;

  return (
    <div className="relative w-full rounded-[var(--radius-xl)] bg-gradient-to-b from-[#101B2C] to-[#070B14] border border-[var(--color-border)] p-6 md:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle,rgba(85,214,232,0.08)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Country Identity */}
        <div className="flex items-start md:items-center gap-4 md:gap-6">
          <div className="text-5xl md:text-6xl select-none filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)]">
            {country.flagEmoji || "🌐"}
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-[#E8EEF7]">
                {country.name}
              </h1>
              <span className="text-xs font-mono px-2 py-0.5 rounded-[var(--radius-sm)] bg-[#152236] text-[#55D6E8] border border-[#55D6E8]/30">
                {country.code}
              </span>
              <span className="text-xs font-mono text-[#94A3B8] px-1.5 py-0.5 rounded bg-[#070B14]/60 border border-[var(--color-border)]">
                {country.alpha2}
              </span>
            </div>

            {country.officialName && country.officialName !== country.name && (
              <p className="text-xs md:text-sm text-[#94A3B8] mt-1 font-medium">
                {country.officialName}
              </p>
            )}

            <div className="flex items-center gap-2 text-xs text-[#94A3B8] mt-2 flex-wrap">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#55D6E8]" />
                {country.region || "Global"}
              </span>
              {country.subregion && (
                <>
                  <span>•</span>
                  <span>{country.subregion}</span>
                </>
              )}
              {country.coordinates && (
                <>
                  <span>•</span>
                  <span className="font-mono text-[11px]">
                    {country.coordinates.lat.toFixed(2)}°, {country.coordinates.lon.toFixed(2)}°
                  </span>
                </>
              )}
              {liveTime.isMounted && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1.5 font-mono text-[11px] px-2 py-0.5 rounded bg-[#152236] text-[#55D6E8] border border-[#55D6E8]/30">
                    <span>{liveTime.isDaytime ? "☀️" : "🌙"}</span>
                    <span className="font-semibold">{liveTime.time24}</span>
                    <span className="text-[#94A3B8] text-[10px]">{liveTime.timeZoneAbbr}</span>
                    <span className="text-[#94A3B8] text-[10px]">({liveTime.utcOffset})</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/"
            className="ws-btn-ghost text-xs md:text-sm"
            title="Return to 3D Globe"
          >
            <span>←</span>
            <span>Globe</span>
          </Link>

          <Link
            href={`/compare?c1=${country.code}`}
            className="ws-btn-ghost text-xs md:text-sm"
            title="Compare with other countries"
          >
            <span>⚖️</span>
            <span>Compare</span>
          </Link>

          <button
            onClick={handleToggleSave}
            className={`ws-btn-ghost text-xs md:text-sm transition-all ${
              isSaved
                ? "text-[#FBBF24] border-[#FBBF24]/50 bg-[#FBBF24]/10"
                : ""
            }`}
            title={isSaved ? "Remove from Saved" : "Save Country"}
          >
            <span>{isSaved ? "★" : "☆"}</span>
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>

          <a
            href={articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ws-btn-primary text-xs md:text-sm"
            title="Read encyclopedic article on Wikipedia"
          >
            <span>Wikipedia</span>
            <span className="text-xs">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
