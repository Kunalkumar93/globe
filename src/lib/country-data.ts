/**
 * Centralized Country Data Service — orchestrates local structured data with optional external enrichment.
 * Implements bounded caching and in-flight request deduplication.
 */

import { getCountryByCode } from "./country-registry";
import { fetchAllWorldBankIndicators } from "./api-clients/world-bank";
import { fetchWikiSummary } from "./api-clients/wikipedia";
import { fetchWikimediaImages } from "./api-clients/wikimedia";
import type { CountryProfile, CountryRecord } from "@/types/country";
import fallbackSummariesJson from "@/data/fallback-summaries.json";

const fallbackSummaries = fallbackSummariesJson as Record<string, string>;

// Request deduplication cache
const inFlightRequests = new Map<string, Promise<CountryProfile | null>>();
const profileCache = new Map<string, { data: CountryProfile; timestamp: number }>();
const PROFILE_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Generates an accurate, clean structured fallback summary for any country
 * when a specific curated summary is not in fallback-summaries.json.
 */
function buildDynamicFallbackSummary(record: CountryRecord): string {
  const parts: string[] = [];
  const official = record.officialName ? ` (officially ${record.officialName})` : "";
  const location = record.subregion
    ? `located in ${record.subregion}, ${record.region}`
    : record.region
    ? `located in ${record.region}`
    : "";

  parts.push(
    `${record.name}${official} is a sovereign country ${location}.`
  );

  if (record.capital && record.capital.length > 0 && record.capital[0] !== "N/A") {
    parts.push(`The capital city is ${record.capital.join(", ")}.`);
  }

  if (record.population) {
    const popFormatted = new Intl.NumberFormat("en-US").format(record.population);
    const yr = record.populationYear ? ` (${record.populationYear})` : "";
    parts.push(`It has an estimated population of ${popFormatted}${yr}.`);
  }

  if (record.areaKm2) {
    const areaFormatted = new Intl.NumberFormat("en-US").format(record.areaKm2);
    parts.push(`The total land area spans approximately ${areaFormatted} square kilometers.`);
  }

  if (record.languages && record.languages.length > 0) {
    parts.push(`Primary languages spoken include ${record.languages.join(", ")}.`);
  }

  return parts.join(" ");
}

import { getCuratedPlacesForCountry } from "./curated-places";

/**
 * Returns a baseline CountryProfile synchronously from local data.
 * Guarantees instantaneous rendering without waiting for external network.
 */
export function getBaselineProfile(code: string): CountryProfile | null {
  const record = getCountryByCode(code);
  if (!record) return null;

  const fallbackSummary =
    fallbackSummaries[record.code] || buildDynamicFallbackSummary(record);

  const curated = getCuratedPlacesForCountry(record.code);
  const heroPlace =
    curated.find((p) => p.category === "landmark") ||
    curated.find((p) => p.category === "city") ||
    curated[0];
  const media = heroPlace
    ? [
        {
          title: heroPlace.name,
          url: heroPlace.imageUrl,
          pageUrl: heroPlace.imageUrl,
          thumbUrl: heroPlace.imageUrl,
          author: heroPlace.imageAuthor || "Curated Heritage Archive",
          license: heroPlace.imageLicense || "Public Domain / CC",
        },
      ]
    : [];

  return {
    record,
    fallbackSummary,
    wiki: null,
    indicators: {},
    media,
    isEnriched: false,
  };
}

/**
 * Returns a fully enriched CountryProfile, fetching from external APIs concurrently.
 * Invokes optional `onPartial` as soon as Wikipedia & media arrive so cover imagery updates
 * without waiting on slower World Bank indicator requests.
 */
export async function getCountryProfile(
  code: string,
  onPartial?: (profile: CountryProfile) => void
): Promise<CountryProfile | null> {
  const normalizedCode = code.toUpperCase().trim();
  const cached = profileCache.get(normalizedCode);
  if (cached && performance.now() - cached.timestamp < PROFILE_TTL_MS) {
    return cached.data;
  }

  // Deduplicate concurrent requests
  if (inFlightRequests.has(normalizedCode)) {
    return inFlightRequests.get(normalizedCode)!;
  }

  const promise = (async () => {
    const record = getCountryByCode(normalizedCode);
    if (!record) return null;

    const fallbackSummary =
      fallbackSummaries[record.code] || buildDynamicFallbackSummary(record);

    const wikiTitle = record.wikiTitle || record.name;
    const wikiPromise = fetchWikiSummary(wikiTitle);
    const indicatorsPromise = fetchAllWorldBankIndicators(record.code);
    const mediaPromise = fetchWikimediaImages(record.name, 4, wikiTitle);

    // Emit fast visual & summary update before waiting on World Bank indicators
    const [wiki, media] = await Promise.all([wikiPromise, mediaPromise]);
    if (onPartial) {
      onPartial({
        record,
        fallbackSummary,
        wiki,
        indicators: {},
        media,
        isEnriched: false,
      });
    }

    const indicators = await indicatorsPromise;

    const profile: CountryProfile = {
      record,
      fallbackSummary,
      wiki,
      indicators,
      media,
      isEnriched: true,
    };

    // Only cache for the full TTL when imagery or summary succeeded; avoid locking in transient timeouts
    if (media.length > 0 || wiki !== null) {
      profileCache.set(normalizedCode, { data: profile, timestamp: performance.now() });
    }
    return profile;
  })();

  inFlightRequests.set(normalizedCode, promise);

  try {
    const result = await promise;
    return result;
  } finally {
    inFlightRequests.delete(normalizedCode);
  }
}
