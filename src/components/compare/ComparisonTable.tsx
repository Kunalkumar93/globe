"use client";

import React from "react";
import type { CountryProfile } from "@/types/country";
import { COMPARISON_METRICS } from "@/lib/comparison-metrics";

interface ComparisonTableProps {
  profiles: CountryProfile[];
}

export default function ComparisonTable({ profiles }: ComparisonTableProps) {
  const categories = [
    "Demographics & Geography",
    "Macroeconomics",
    "Health & Society",
  ] as const;

  return (
    <div className="space-y-6">
      {categories.map((cat) => {
        const metricsInCategory = COMPARISON_METRICS.filter(
          (m) => m.category === cat
        );

        return (
          <div
            key={cat}
            className="ws-card rounded-[var(--radius-xl)] bg-[#101B2C] border border-[var(--color-border)] shadow-[0_8px_32px_rgba(0,0,0,0.4)] overflow-hidden"
          >
            {/* Category Header */}
            <div className="px-5 py-3.5 bg-[#152236]/70 border-b border-[var(--color-border)] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#E8EEF7] tracking-wide">
                {cat}
              </h3>
              <span className="text-[10px] font-mono text-[#94A3B8]">
                {metricsInCategory.length} metrics
              </span>
            </div>

            {/* Table Matrix */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[#070B14]/40 text-[#94A3B8]">
                    <th className="py-3 px-4 font-semibold w-1/3">Indicator / Source</th>
                    {profiles.map((p) => (
                      <th key={p.record.code} className="py-3 px-4 font-semibold">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{p.record.flagEmoji || "🌐"}</span>
                          <span className="text-[#E8EEF7] font-bold">{p.record.name}</span>
                          <span className="text-[10px] font-mono text-[#55D6E8]">
                            ({p.record.code})
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--color-border)]">
                  {metricsInCategory.map((m) => (
                    <tr
                      key={m.id}
                      className="hover:bg-[#152236]/40 transition-colors"
                    >
                      {/* Metric Title & Source */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#E8EEF7]">{m.label}</div>
                        <div className="text-[10px] text-[#94A3B8] font-mono mt-0.5">
                          Unit: {m.unit} • {m.source}
                        </div>
                      </td>

                      {/* Values for each country */}
                      {profiles.map((p) => {
                        const res = m.extract(p);
                        return (
                          <td key={p.record.code} className="py-3 px-4">
                            <div
                              className={`font-mono text-xs ${
                                res.isMissing
                                  ? "text-[#94A3B8] italic"
                                  : "text-[#E8EEF7] font-semibold"
                              }`}
                            >
                              {res.display}
                            </div>
                            {res.year && (
                              <div className="text-[10px] text-[#94A3B8] font-mono mt-0.5">
                                Year: {res.year}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
