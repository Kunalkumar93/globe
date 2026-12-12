/**
 * World Bank API client for macroeconomic and demographic indicators.
 * Normalizes values, retains reference years, sources, and missing-data flags.
 */

import type { IndicatorValue } from "@/types/country";

export const WORLD_BANK_INDICATORS: Record<
  string,
  { label: string; unit: string }
> = {
  "NY.GDP.MKTP.CD": { label: "Gross Domestic Product (GDP)", unit: "USD" },
  "NY.GDP.PCAP.CD": { label: "GDP per Capita", unit: "USD" },
  "SP.POP.TOTL": { label: "Total Population", unit: "people" },
  "SP.DYN.LE00.IN": { label: "Life Expectancy at Birth", unit: "years" },
};

// In-memory cache with 1-hour TTL
interface CacheEntry {
  data: IndicatorValue;
  timestamp: number;
}
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 60 * 1000;

export async function fetchWorldBankIndicator(
  countryCode: string,
  indicatorId: string
): Promise<IndicatorValue> {
  const code = countryCode.toUpperCase();
  const cacheKey = `${code}:${indicatorId}`;
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const def = WORLD_BANK_INDICATORS[indicatorId] || {
    label: indicatorId,
    unit: "value",
  };
  const sourceUrl = `https://data.worldbank.org/indicator/${indicatorId}?locations=${code}`;

  const defaultMissing: IndicatorValue = {
    countryCode: code,
    indicatorId,
    label: def.label,
    value: null,
    unit: def.unit,
    year: null,
    source: "World Bank Open Data",
    sourceUrl,
    isMissing: true,
  };

  try {
    const url = `https://api.worldbank.org/v2/country/${code}/indicator/${indicatorId}?format=json&mrnev=1`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4500),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      cache.set(cacheKey, { data: defaultMissing, timestamp: Date.now() });
      return defaultMissing;
    }

    const json = await res.json();
    if (!Array.isArray(json) || json.length < 2 || !Array.isArray(json[1]) || json[1].length === 0) {
      cache.set(cacheKey, { data: defaultMissing, timestamp: Date.now() });
      return defaultMissing;
    }

    const record = json[1][0];
    const rawValue = record.value;

    if (rawValue === null || rawValue === undefined || isNaN(Number(rawValue))) {
      cache.set(cacheKey, { data: defaultMissing, timestamp: Date.now() });
      return defaultMissing;
    }

    const parsedYear = record.date ? parseInt(record.date, 10) : null;
    const normalized: IndicatorValue = {
      countryCode: code,
      indicatorId,
      label: record.indicator?.value || def.label,
      value: Number(rawValue),
      unit: def.unit,
      year: isNaN(parsedYear!) ? null : parsedYear,
      source: "World Bank Open Data",
      sourceUrl,
      isMissing: false,
    };

    cache.set(cacheKey, { data: normalized, timestamp: Date.now() });
    return normalized;
  } catch (err) {
    console.warn(`[WorldBank API] Failed to fetch ${indicatorId} for ${code}:`, err);
    return defaultMissing;
  }
}

/**
 * Concurrently fetches all supported World Bank indicators for a country.
 */
export async function fetchAllWorldBankIndicators(
  countryCode: string
): Promise<Record<string, IndicatorValue>> {
  const indicatorIds = Object.keys(WORLD_BANK_INDICATORS);
  const results = await Promise.all(
    indicatorIds.map((id) => fetchWorldBankIndicator(countryCode, id))
  );

  const mapped: Record<string, IndicatorValue> = {};
  results.forEach((res) => {
    mapped[res.indicatorId] = res;
  });
  return mapped;
}
