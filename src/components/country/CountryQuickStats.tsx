"use client";

import React from "react";
import type { CountryRecord, IndicatorValue } from "@/types/country";

interface CountryQuickStatsProps {
  country: CountryRecord;
  indicators?: Record<string, IndicatorValue>;
}

export default function CountryQuickStats({
  country,
  indicators = {},
}: CountryQuickStatsProps) {
  // Format numbers cleanly
  const formatNumber = (num?: number) => {
    if (num === undefined || num === null) return null;
    return new Intl.NumberFormat("en-US").format(num);
  };

  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return null;
    if (val >= 1e12) return `$${(val / 1e12).toFixed(2)} Trillion`;
    if (val >= 1e9) return `$${(val / 1e9).toFixed(2)} Billion`;
    if (val >= 1e6) return `$${(val / 1e6).toFixed(2)} Million`;
    return `$${new Intl.NumberFormat("en-US").format(Math.round(val))}`;
  };

  // Indicators from World Bank
  const gdp = indicators["NY.GDP.MKTP.CD"];
  const gdpPerCapita = indicators["NY.GDP.PCAP.CD"];
  const lifeExp = indicators["SP.DYN.LE00.IN"];
  const wbPop = indicators["SP.POP.TOTL"];

  // Prefer World Bank live population if available, else local snapshot
  const displayPopulation = wbPop?.value ?? country.population;
  const populationYear = wbPop?.year ?? country.populationYear ?? 2024;
  const populationSource = wbPop?.value ? "World Bank" : "REST Countries";

  const cards = [
    {
      label: "Capital City",
      value: country.capital?.[0] && country.capital[0] !== "N/A" ? country.capital.join(", ") : "Not specified",
      unit: "Administrative Seat",
      source: "ISO / Baseline",
      year: null,
      isAvailable: Boolean(country.capital?.[0] && country.capital[0] !== "N/A"),
    },
    {
      label: "Population",
      value: formatNumber(displayPopulation),
      unit: "people",
      source: populationSource,
      year: populationYear,
      isAvailable: displayPopulation !== null && displayPopulation !== undefined,
    },
    {
      label: "Total Area",
      value: formatNumber(country.areaKm2),
      unit: "sq km (km²)",
      source: "Natural Earth",
      year: 2024,
      isAvailable: Boolean(country.areaKm2),
    },
    {
      label: "Gross Domestic Product (GDP)",
      value: gdp?.value ? formatCurrency(gdp.value) : null,
      unit: "Nominal USD",
      source: gdp?.source || "World Bank",
      year: gdp?.year || null,
      isAvailable: Boolean(gdp?.value),
    },
    {
      label: "GDP per Capita",
      value: gdpPerCapita?.value ? `$${new Intl.NumberFormat("en-US").format(Math.round(gdpPerCapita.value))}` : null,
      unit: "USD per person",
      source: gdpPerCapita?.source || "World Bank",
      year: gdpPerCapita?.year || null,
      isAvailable: Boolean(gdpPerCapita?.value),
    },
    {
      label: "Life Expectancy",
      value: lifeExp?.value ? `${lifeExp.value.toFixed(1)} years` : null,
      unit: "at birth",
      source: lifeExp?.source || "World Bank",
      year: lifeExp?.year || null,
      isAvailable: Boolean(lifeExp?.value),
    },
    {
      label: "Currency",
      value: country.currencies?.length > 0
        ? country.currencies.map((c) => `${c.name || c.code} (${c.symbol || c.code})`).join(", ")
        : null,
      unit: "Official Tender",
      source: "ISO 4217",
      year: null,
      isAvailable: country.currencies?.length > 0,
    },
    {
      label: "Official Languages",
      value: country.languages?.length > 0 ? country.languages.join(", ") : null,
      unit: "Recognized",
      source: "National Registry",
      year: null,
      isAvailable: country.languages?.length > 0,
    },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-mono uppercase tracking-widest text-[#94A3B8]">
          Quick Statistics & Core Indicators
        </h2>
        <span className="text-[11px] text-[#55D6E8] font-mono">
          Normalized Datasets
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className="ws-card p-4 flex flex-col justify-between min-h-[110px]"
          >
            <div>
              <div className="ws-label">{card.label}</div>
              <div className="mt-1">
                {card.isAvailable && card.value ? (
                  <span className="text-lg font-semibold text-[#E8EEF7] tracking-tight">
                    {card.value}
                  </span>
                ) : (
                  <span className="text-sm italic text-[#94A3B8]/70">
                    Data unavailable
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--color-border)] text-[10px] text-[#94A3B8] font-mono">
              <span>{card.unit}</span>
              <span>
                {card.source}
                {card.year ? ` '${String(card.year).slice(-2)}` : ""}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
