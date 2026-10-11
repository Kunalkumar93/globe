"use client";

import React from "react";
import type { IndicatorValue } from "@/types/country";

interface CountryEconomyProps {
  countryCode: string;
  countryName: string;
  indicators: Record<string, IndicatorValue>;
}

export default function CountryEconomy({
  countryCode,
  countryName,
  indicators,
}: CountryEconomyProps) {
  const items = Object.values(indicators);

  return (
    <div className="ws-panel p-6 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[var(--color-border)]">
        <div>
          <h3 className="text-lg font-bold text-[#E8EEF7]">
            Economic & Demographic Indicators
          </h3>
          <p className="text-xs text-[#94A3B8] mt-1">
            Standardized metrics reported by the World Bank API for {countryName}.
          </p>
        </div>

        <a
          href={`https://data.worldbank.org/country/${countryCode.toLowerCase()}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-mono text-[#55D6E8] hover:underline flex items-center gap-1 shrink-0"
        >
          <span>World Bank Portal</span>
          <span>↗</span>
        </a>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center text-sm text-[#94A3B8]">
          Economic indicators currently loading or not reported for this jurisdiction.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((ind) => (
            <div
              key={ind.indicatorId}
              className="p-4 rounded-[var(--radius-md)] bg-[#152236]/50 border border-[var(--color-border)] flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-medium text-[#94A3B8]">{ind.label}</div>
                <div className="mt-2">
                  {!ind.isMissing && ind.value !== null ? (
                    <div className="text-xl font-bold text-[#E8EEF7] tracking-tight">
                      {ind.unit === "USD"
                        ? `$${new Intl.NumberFormat("en-US").format(ind.value)}`
                        : `${new Intl.NumberFormat("en-US").format(ind.value)} ${ind.unit}`}
                    </div>
                  ) : (
                    <div className="text-sm italic text-[#94A3B8]/60">
                      Indicator not reported
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between mt-4 pt-2 border-t border-[var(--color-border)] text-[11px] font-mono text-[#94A3B8]">
                <span>
                  {ind.year ? `Reporting Year: ${ind.year}` : "Period: N/A"}
                </span>
                <a
                  href={ind.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#55D6E8] hover:underline"
                >
                  {ind.source} ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
