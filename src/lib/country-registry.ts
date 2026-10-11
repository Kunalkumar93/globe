/**
 * Country Registry — canonical lookup by ISO alpha-3 code.
 * This is the single source of truth for country identity.
 * All features (globe, search, compare, quiz, saved) use this.
 */
import type { CountryRecord, CountrySummary } from "@/types/country";
import rawCountries from "@/data/countries.json";

// Cast and deduplicate (JSON may have edge cases)
const _seen = new Set<string>();
const COUNTRIES: CountryRecord[] = (rawCountries as CountryRecord[]).filter(
  (c) => {
    if (_seen.has(c.code)) return false;
    _seen.add(c.code);
    return true;
  }
);

/** Map by ISO alpha-3 for O(1) lookup */
const BY_CODE = new Map<string, CountryRecord>(
  COUNTRIES.map((c) => [c.code.toUpperCase(), c])
);

/** Map by ISO alpha-2 for flag emoji / external API bridging */
const BY_ALPHA2 = new Map<string, CountryRecord>(
  COUNTRIES.map((c) => [c.alpha2.toUpperCase(), c])
);

// ─── Lookups ────────────────────────────────────────────────────────────────

/** Get a country by ISO alpha-3 code (case-insensitive). */
export function getCountryByCode(code: string): CountryRecord | undefined {
  return BY_CODE.get(code.toUpperCase());
}

/** Get a country by ISO alpha-2 code (case-insensitive). */
export function getCountryByAlpha2(alpha2: string): CountryRecord | undefined {
  return BY_ALPHA2.get(alpha2.toUpperCase());
}

/** Returns all countries in the registry. */
export function getAllCountries(): CountryRecord[] {
  return COUNTRIES;
}

/** Returns lightweight summaries for search dropdowns and list views. */
export function getAllCountrySummaries(): CountrySummary[] {
  return COUNTRIES.map((c) => ({
    code: c.code,
    name: c.name,
    flagEmoji: c.flagEmoji,
    capital: c.capital[0],
    region: c.region,
  }));
}

// ─── Search ──────────────────────────────────────────────────────────────────

/**
 * Fuzzy search over name, aliases, capital, and code.
 * Returns up to `limit` results, sorted by relevance.
 */
export function searchCountries(
  query: string,
  limit = 8
): CountrySummary[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();

  const scored = COUNTRIES.map((c) => {
    let score = 0;
    const name = c.name.toLowerCase();
    const code = c.code.toLowerCase();

    if (name === q || code === q) score += 100;
    else if (name.startsWith(q) || code.startsWith(q)) score += 60;
    else if (name.includes(q)) score += 40;
    else if (c.aliases.some((a) => a.toLowerCase().includes(q))) score += 30;
    else if (c.capital.some((cap) => cap.toLowerCase().includes(q))) score += 20;

    return { country: c, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ country: c }) => ({
      code: c.code,
      name: c.name,
      flagEmoji: c.flagEmoji,
      capital: c.capital[0],
      region: c.region,
    }));
}

/** Returns countries in a given region. */
export function getCountriesByRegion(region: string): CountryRecord[] {
  return COUNTRIES.filter(
    (c) => c.region?.toLowerCase() === region.toLowerCase()
  );
}

/** Normalise a GeoJSON "name" property to an ISO alpha-3 code.
 *  Tries exact match, then alias match, then partial match.
 */
export function resolveGeoJsonName(geoName: string): string | undefined {
  const q = geoName.toLowerCase().trim();
  // Direct code match
  const byCode = BY_CODE.get(q.toUpperCase());
  if (byCode) return byCode.code;
  // Exact name match
  const byName = COUNTRIES.find((c) => c.name.toLowerCase() === q);
  if (byName) return byName.code;
  // Alias match
  const byAlias = COUNTRIES.find((c) =>
    c.aliases.some((a) => a.toLowerCase() === q)
  );
  if (byAlias) return byAlias.code;
  // Official name match
  const byOfficial = COUNTRIES.find(
    (c) => c.officialName?.toLowerCase() === q
  );
  if (byOfficial) return byOfficial.code;
  // Partial match as last resort
  const partial = COUNTRIES.find(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.aliases.some((a) => a.toLowerCase().includes(q))
  );
  return partial?.code;
}
