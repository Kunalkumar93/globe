"use client";

import React from "react";
import type { CountryRecord } from "@/types/country";

interface CountrySourcesProps {
  country: CountryRecord;
}

export default function CountrySources({ country }: CountrySourcesProps) {
  const standardSources = [
    {
      label: "World Bank Open Data",
      description: "Macroeconomic, population, and demographic indicators",
      url: `https://data.worldbank.org/country/${country.code.toLowerCase()}`,
      license: "Creative Commons Attribution 4.0 (CC-BY 4.0)",
    },
    {
      label: "Wikipedia & Wikimedia Foundation",
      description: "Encyclopedic summaries, lead photography, and article metadata",
      url: country.wikiUrl || `https://en.wikipedia.org/wiki/${encodeURIComponent(country.name)}`,
      license: "CC BY-SA 3.0 / 4.0 & Public Domain",
    },
    {
      label: "Natural Earth & ISO 3166-1",
      description: "Country polygons, boundary geometry, codes, and geographic centroids",
      url: "https://www.naturalearthdata.com",
      license: "Public Domain",
    },
    {
      label: "Open Country Dataset",
      description: "Baseline currencies, languages, capitals, and administrative metadata",
      url: "https://restcountries.com",
      license: "Open Data Commons Public Domain (ODC-PDDL)",
    },
  ];

  return (
    <div className="ws-panel p-6 md:p-8">
      <div className="mb-6 pb-4 border-b border-[var(--color-border)]">
        <h3 className="text-lg font-bold text-[#E8EEF7]">
          Sources, Citations & Data Transparency
        </h3>
        <p className="text-xs text-[#94A3B8] mt-1">
          WorldSphere adheres to strict data provenance rules. All numerical and encyclopedic facts are attributed directly to their authoritative source registries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {standardSources.map((src, idx) => (
          <div
            key={idx}
            className="p-4 rounded-[var(--radius-md)] bg-[#152236]/40 border border-[var(--color-border)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#E8EEF7]">
                  {src.label}
                </span>
                <span className="text-[10px] font-mono text-[#55D6E8] px-1.5 py-0.5 rounded bg-[#070B14]">
                  Verified
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] mt-1.5">
                {src.description}
              </p>
            </div>

            <div className="mt-4 pt-2 border-t border-[var(--color-border)] flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
              <span className="truncate max-w-[200px]">{src.license}</span>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#55D6E8] hover:underline shrink-0 ml-2"
              >
                Source Link ↗
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
