import type { CountryProfile } from "@/types/country";
import { getLocalTimeInfo } from "./timezone-service";

export interface MetricDefinition {
  id: string;
  label: string;
  category: "Demographics & Geography" | "Macroeconomics" | "Health & Society";
  unit: string;
  source: string;
  isNumeric: boolean;
  extract: (profile: CountryProfile) => {
    rawNum: number | null;
    display: string;
    year?: number | string;
    isMissing: boolean;
  };
}

export const COMPARISON_METRICS: MetricDefinition[] = [
  // --- DEMOGRAPHICS & GEOGRAPHY ---
  {
    id: "population",
    label: "Total Population",
    category: "Demographics & Geography",
    unit: "People",
    source: "World Bank / National Census",
    isNumeric: true,
    extract: (p) => {
      const ind = p.indicators["SP.POP.TOTL"];
      const val = ind?.value ?? p.record.population;
      if (!val || val <= 0) {
        return { rawNum: null, display: "Not reported", isMissing: true };
      }
      return {
        rawNum: val,
        display: val >= 1e9
          ? `${(val / 1e9).toFixed(2)}B (${val.toLocaleString()})`
          : val >= 1e6
          ? `${(val / 1e6).toFixed(2)}M (${val.toLocaleString()})`
          : val.toLocaleString(),
        year: ind?.year || 2024,
        isMissing: false,
      };
    },
  },
  {
    id: "area",
    label: "Land Area",
    category: "Demographics & Geography",
    unit: "km²",
    source: "Natural Earth & UN Statistics",
    isNumeric: true,
    extract: (p) => {
      const val = p.record.areaKm2;
      if (!val || val <= 0) {
        return { rawNum: null, display: "Not reported", isMissing: true };
      }
      return {
        rawNum: val,
        display: `${val.toLocaleString()} km²`,
        year: "Current",
        isMissing: false,
      };
    },
  },
  {
    id: "density",
    label: "Population Density",
    category: "Demographics & Geography",
    unit: "people / km²",
    source: "Derived (Population / Area)",
    isNumeric: true,
    extract: (p) => {
      const pop = p.indicators["SP.POP.TOTL"]?.value ?? p.record.population;
      const area = p.record.areaKm2;
      if (!pop || !area || area <= 0) {
        return { rawNum: null, display: "Unavailable", isMissing: true };
      }
      const density = Math.round((pop / area) * 10) / 10;
      return {
        rawNum: density,
        display: `${density.toLocaleString()} / km²`,
        year: "Current",
        isMissing: false,
      };
    },
  },
  {
    id: "continent",
    label: "Continent & Region",
    category: "Demographics & Geography",
    unit: "Region",
    source: "UN Geoscheme",
    isNumeric: false,
    extract: (p) => {
      const region = p.record.subregion || p.record.region || "Global";
      return {
        rawNum: null,
        display: region,
        year: undefined,
        isMissing: false,
      };
    },
  },
  {
    id: "capital",
    label: "Capital City",
    category: "Demographics & Geography",
    unit: "City",
    source: "National Registry",
    isNumeric: false,
    extract: (p) => {
      const cap = p.record.capital?.[0];
      return {
        rawNum: null,
        display: cap || "None (De facto)",
        year: undefined,
        isMissing: !cap,
      };
    },
  },

  // --- MACROECONOMICS ---
  {
    id: "gdp",
    label: "GDP (Nominal)",
    category: "Macroeconomics",
    unit: "Current USD ($)",
    source: "World Bank National Accounts",
    isNumeric: true,
    extract: (p) => {
      const ind = p.indicators["NY.GDP.MKTP.CD"];
      if (!ind || ind.isMissing || ind.value === null) {
        return { rawNum: null, display: "Unavailable", isMissing: true };
      }
      const val = ind.value;
      const fmt =
        val >= 1e12
          ? `$${(val / 1e12).toFixed(2)} Trillion`
          : val >= 1e9
          ? `$${(val / 1e9).toFixed(2)} Billion`
          : `$${Math.round(val).toLocaleString()}`;
      return {
        rawNum: val,
        display: fmt,
        year: ind.year || 2024,
        isMissing: false,
      };
    },
  },
  {
    id: "gdpPerCapita",
    label: "GDP per Capita",
    category: "Macroeconomics",
    unit: "Current USD ($)",
    source: "World Bank National Accounts",
    isNumeric: true,
    extract: (p) => {
      const ind = p.indicators["NY.GDP.PCAP.CD"];
      if (!ind || ind.isMissing || ind.value === null) {
        return { rawNum: null, display: "Unavailable", isMissing: true };
      }
      return {
        rawNum: ind.value,
        display: `$${Math.round(ind.value).toLocaleString()}`,
        year: ind.year || 2024,
        isMissing: false,
      };
    },
  },
  {
    id: "currency",
    label: "Primary Currency",
    category: "Macroeconomics",
    unit: "ISO 4217",
    source: "ISO 4217 Registry",
    isNumeric: false,
    extract: (p) => {
      const curr = p.record.currencies?.[0];
      if (!curr) return { rawNum: null, display: "Unavailable", isMissing: true };
      return {
        rawNum: null,
        display: `${curr.name} (${curr.code})`,
        year: undefined,
        isMissing: false,
      };
    },
  },

  // --- HEALTH & SOCIETY ---
  {
    id: "lifeExpectancy",
    label: "Life Expectancy at Birth",
    category: "Health & Society",
    unit: "Years",
    source: "World Bank / WHO",
    isNumeric: true,
    extract: (p) => {
      const ind = p.indicators["SP.DYN.LE00.IN"];
      if (!ind || ind.isMissing || ind.value === null) {
        return { rawNum: null, display: "Unavailable", isMissing: true };
      }
      return {
        rawNum: ind.value,
        display: `${ind.value.toFixed(1)} years`,
        year: ind.year || 2024,
        isMissing: false,
      };
    },
  },
  {
    id: "language",
    label: "Primary Language",
    category: "Health & Society",
    unit: "Language",
    source: "National Census / Ethnologue",
    isNumeric: false,
    extract: (p) => {
      const lang = p.record.languages?.[0];
      return {
        rawNum: null,
        display: lang || "Not specified",
        year: undefined,
        isMissing: !lang,
      };
    },
  },
  {
    id: "timezone",
    label: "Primary Time Zone & Local Time",
    category: "Health & Society",
    unit: "Timezone",
    source: "IANA Time Zone Database",
    isNumeric: false,
    extract: (p) => {
      const tz = p.record.timezones?.[0] || "UTC";
      const info = getLocalTimeInfo(tz);
      const zoneCount = p.record.timezones?.length || 1;
      const zoneNote = zoneCount > 1 ? ` (${zoneCount} zones)` : "";
      return {
        rawNum: null,
        display: `${tz} • ${info.time24} ${info.timeZoneAbbr}${zoneNote}`,
        year: undefined,
        isMissing: !p.record.timezones || p.record.timezones.length === 0,
      };
    },
  },
  {
    id: "tld",
    label: "Internet Domain (TLD)",
    category: "Health & Society",
    unit: "TLD",
    source: "IANA Root Zone",
    isNumeric: false,
    extract: (p) => {
      return {
        rawNum: null,
        display: `.${p.record.alpha2.toLowerCase()}`,
        year: undefined,
        isMissing: false,
      };
    },
  },
];
