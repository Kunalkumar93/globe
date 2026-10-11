// ============================================================
// WorldSphere — Core Country Types
// ISO 3166-1 alpha-3 is the canonical key throughout the app
// ============================================================

export type SourceReference = {
  label: string;
  url: string;
  publisher?: string;
  accessedAt?: string;
  publicationYear?: number;
  license?: string;
};

export type Currency = {
  code: string;
  name?: string;
  symbol?: string;
};

export type Coordinates = {
  lat: number;
  lon: number;
};

/** Core country record sourced from local validated JSON snapshot */
export type CountryRecord = {
  code: string;           // ISO alpha-3 canonical key e.g. "IND"
  alpha2: string;         // ISO alpha-2 e.g. "IN" (for flag emoji & APIs)
  name: string;           // Common display name
  officialName?: string;
  aliases: string[];      // Search aliases incl. local name variants
  capital: string[];
  region?: string;
  subregion?: string;
  population?: number;
  populationYear?: number;
  areaKm2?: number;
  currencies: Currency[];
  languages: string[];
  flagUrl?: string;       // Emoji flag or URL
  flagEmoji?: string;
  coordinates?: Coordinates;
  timezones?: string[];   // IANA identifiers e.g. ["Asia/Kolkata"]
  wikiTitle?: string;     // Canonical Wikipedia article title
  wikiUrl?: string;
  sources: SourceReference[];
};

/** Lightweight record used for search results and registry lookups */
export type CountrySummary = {
  code: string;
  name: string;
  flagEmoji?: string;
  capital?: string;
  region?: string;
};

/** Normalized statistical indicator value from World Bank or similar */
export type IndicatorValue = {
  countryCode: string;
  indicatorId: string;
  label: string;
  value: number | null;
  unit: string;
  year: number | null;
  source: string;
  sourceUrl: string;
  isMissing: boolean;
};

/** Wikipedia enrichment data — optional, fetched async */
export type WikiSummary = {
  extract: string;
  articleUrl: string;
  thumbnail?: {
    url: string;
    width: number;
    height: number;
  };
  retrieved: string; // ISO timestamp
};

/** Wikimedia Commons media asset with full attribution */
export type MediaAsset = {
  title: string;
  url: string;        // Direct image URL
  pageUrl: string;    // Commons file page
  thumbUrl?: string;
  author?: string;
  license?: string;
  licenseUrl?: string;
  attribution?: string;
};

/** Data layer descriptor for globe choropleth layers */
export type DataLayer = {
  id: string;
  title: string;
  description: string;
  indicatorId: string;
  unit: string;
  source: string;
  sourceUrl: string;
  referenceYear?: number;
  colorScale: [string, string]; // [low, high] hex
  missingColor: string;
};

/** Unified composite country profile combining baseline record with enrichment */
export type CountryProfile = {
  record: CountryRecord;
  fallbackSummary: string;
  wiki: WikiSummary | null;
  indicators: Record<string, IndicatorValue>;
  media: MediaAsset[];
  isEnriched: boolean;
};
