/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import type { WikiSummary } from "@/types/country";

interface CountryOverviewProps {
  countryName: string;
  fallbackSummary: string;
  wiki: WikiSummary | null;
  wikiUrl?: string;
}

export default function CountryOverview({
  countryName,
  fallbackSummary,
  wiki,
  wikiUrl,
}: CountryOverviewProps) {
  const summaryText = wiki?.extract || fallbackSummary;
  const isFromWikipedia = Boolean(wiki?.extract);
  const articleUrl =
    wiki?.articleUrl ||
    wikiUrl ||
    `https://en.wikipedia.org/wiki/${encodeURIComponent(countryName.replace(/ /g, "_"))}`;

  return (
    <div className="ws-panel p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-start">
      {/* Thumbnail Image if available */}
      {wiki?.thumbnail && (
        <div className="w-full md:w-64 lg:w-72 shrink-0 rounded-[var(--radius-lg)] overflow-hidden border border-[var(--color-border)] shadow-[0_4px_16px_rgba(0,0,0,0.4)] bg-[#070B14]">
          <img
            src={wiki.thumbnail.url}
            alt={`${countryName} lead visual`}
            className="w-full h-48 md:h-56 object-cover hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="p-2 text-[10px] font-mono text-[#94A3B8] text-center bg-[#101B2C]/90">
            Wikimedia Article Thumbnail
          </div>
        </div>
      )}

      {/* Encyclopedic Summary Text */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-bold text-[#E8EEF7] tracking-tight">
              Country Overview & Summary
            </h3>
            <span
              className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                isFromWikipedia
                  ? "bg-[#55D6E8]/10 text-[#55D6E8] border-[#55D6E8]/30"
                  : "bg-[#FBBF24]/10 text-[#FBBF24] border-[#FBBF24]/30"
              }`}
            >
              {isFromWikipedia ? "Wikipedia REST API" : "Verified Snapshot"}
            </span>
          </div>

          <p className="text-sm md:text-base leading-relaxed text-[#E8EEF7]/90 font-normal">
            {summaryText}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--color-border)] flex items-center justify-between text-xs text-[#94A3B8]">
          <span>
            {isFromWikipedia
              ? `Retrieved: ${wiki!.retrieved.slice(0, 10)}`
              : "Source: Verified Editorial Baseline"}
          </span>

          <a
            href={articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#55D6E8] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Read full Wikipedia article</span>
            <span>↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
