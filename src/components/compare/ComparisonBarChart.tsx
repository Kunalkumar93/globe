"use client";

import React from "react";
import type { CountryProfile } from "@/types/country";
import type { MetricDefinition } from "@/lib/comparison-metrics";

interface ComparisonBarChartProps {
  metric: MetricDefinition;
  profiles: CountryProfile[];
}

export default function ComparisonBarChart({
  metric,
  profiles,
}: ComparisonBarChartProps) {
  // Extract values for each country
  const dataPoints = profiles.map((p) => {
    const extracted = metric.extract(p);
    return {
      country: p.record,
      rawNum: extracted.rawNum,
      display: extracted.display,
      year: extracted.year,
      isMissing: extracted.isMissing,
    };
  });

  // Calculate maximum for normalization
  const validNumbers = dataPoints
    .map((d) => d.rawNum)
    .filter((n): n is number => n !== null && n > 0);

  const maxVal = validNumbers.length > 0 ? Math.max(...validNumbers) : 1;
  const leaderIndex =
    validNumbers.length > 0
      ? dataPoints.findIndex((d) => d.rawNum === maxVal)
      : -1;

  return (
    <div className="ws-card p-4 sm:p-5 rounded-[var(--radius-xl)] bg-[#101B2C] border border-[var(--color-border)] shadow-[0_8px_24px_rgba(0,0,0,0.4)] space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-[var(--color-border)]">
        <div>
          <h3 className="text-sm font-bold text-[#E8EEF7] flex items-center gap-2">
            <span>{metric.label}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#152236] text-[#55D6E8] border border-[#55D6E8]/30">
              {metric.unit}
            </span>
          </h3>
          <p className="text-[11px] text-[#94A3B8] mt-0.5">Source: {metric.source}</p>
        </div>

        {validNumbers.length >= 2 && leaderIndex !== -1 && (
          <div className="text-[11px] text-[#55D6E8] font-mono flex items-center gap-1 self-start sm:self-auto bg-[#55D6E8]/10 px-2 py-0.5 rounded border border-[#55D6E8]/20">
            <span>★ Highest:</span>
            <span className="font-bold">{dataPoints[leaderIndex].country.name}</span>
          </div>
        )}
      </div>

      {/* Bars Stack */}
      <div className="space-y-3 pt-1">
        {dataPoints.map((dp, idx) => {
          const isLeader = idx === leaderIndex && validNumbers.length > 1;
          const percentage =
            dp.rawNum !== null && maxVal > 0
              ? Math.max(6, Math.round((dp.rawNum / maxVal) * 100))
              : 0;

          return (
            <div key={dp.country.code} className="space-y-1.5">
              {/* Row Label */}
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium text-[#E8EEF7]">
                  <span className="text-base leading-none">{dp.country.flagEmoji || "🌐"}</span>
                  <span className="truncate max-w-[140px] sm:max-w-[200px]">{dp.country.name}</span>
                  <span className="text-[10px] font-mono text-[#94A3B8]">({dp.country.code})</span>
                </div>

                <div className="flex items-center gap-2 font-mono">
                  <span
                    className={`font-semibold ${
                      dp.isMissing
                        ? "text-[#94A3B8] italic"
                        : isLeader
                        ? "text-[#55D6E8]"
                        : "text-[#E8EEF7]"
                    }`}
                  >
                    {dp.display}
                  </span>
                  {dp.year && (
                    <span className="text-[10px] text-[#94A3B8] hidden sm:inline">
                      ({dp.year})
                    </span>
                  )}
                </div>
              </div>

              {/* Comparative Bar Track */}
              <div className="h-4 sm:h-5 w-full bg-[#070B14] rounded-full overflow-hidden p-0.5 border border-[var(--color-border)] relative">
                {!dp.isMissing && dp.rawNum !== null ? (
                  <div
                    style={{ width: `${percentage}%` }}
                    className={`h-full rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-2 text-[9px] font-mono font-bold ${
                      isLeader
                        ? "bg-gradient-to-r from-[#2BA8B8] via-[#55D6E8] to-[#7AE4F2] text-[#070B14] shadow-[0_0_12px_rgba(85,214,232,0.4)]"
                        : "bg-gradient-to-r from-[#152236] to-[#334155] text-[#94A3B8]"
                    }`}
                  >
                    {percentage > 15 && `${percentage}%`}
                  </div>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-[10px] font-mono text-[#94A3B8] italic">
                    Data not reported by source
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
