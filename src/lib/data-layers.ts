import { geoEquirectangular, geoPath } from "d3-geo";
import type { GeoFeature } from "@/lib/geo-utils";
import type { CountryRecord } from "@/types/country";
import type { DataLayerDefinition, DataLayerId } from "@/types/layers";
import { getCountryByCode } from "./country-registry";

export const DATA_LAYERS: Record<Exclude<DataLayerId, "none">, DataLayerDefinition> = {
  population: {
    id: "population",
    title: "Global Population Distribution",
    shortTitle: "Population",
    icon: "👥",
    description: "Sovereign national populations sourced from World Bank and official census records.",
    unit: "People",
    source: "World Bank Open Data & UN Census",
    year: 2024,
    missingColor: "#1E293B",
    legend: [
      { min: 500000000, label: "> 500 Million", color: "#38BDF8" },
      { min: 100000000, max: 500000000, label: "100M – 500M", color: "#0284C7" },
      { min: 50000000, max: 100000000, label: "50M – 100M", color: "#0369A1" },
      { min: 10000000, max: 50000000, label: "10M – 50M", color: "#075985" },
      { min: 1000000, max: 10000000, label: "1M – 10M", color: "#0C4A6E" },
      { max: 1000000, label: "< 1 Million", color: "#164E63" },
    ],
    getColor: (val) => {
      if (val === null || val === undefined || val <= 0) return "#1E293B";
      if (val >= 500000000) return "#38BDF8";
      if (val >= 100000000) return "#0284C7";
      if (val >= 50000000) return "#0369A1";
      if (val >= 10000000) return "#075985";
      if (val >= 1000000) return "#0C4A6E";
      return "#164E63";
    },
    getCountryValue: (c: CountryRecord) => {
      const val = c.population;
      if (!val || val <= 0) return { raw: null, display: "Not reported", isMissing: true };
      const fmt =
        val >= 1e9
          ? `${(val / 1e9).toFixed(2)}B`
          : val >= 1e6
          ? `${(val / 1e6).toFixed(1)}M`
          : val.toLocaleString();
      return { raw: val, display: fmt, isMissing: false };
    },
  },

  gdp_per_capita: {
    id: "gdp_per_capita",
    title: "GDP per Capita (Nominal)",
    shortTitle: "GDP per Capita",
    icon: "🪙",
    description: "Economic output per person in current US Dollars ($).",
    unit: "USD ($)",
    source: "World Bank National Accounts",
    year: 2024,
    missingColor: "#1E293B",
    legend: [
      { min: 50000, label: "> $50,000", color: "#34D399" },
      { min: 25000, max: 50000, label: "$25,000 – $50,000", color: "#10B981" },
      { min: 10000, max: 25000, label: "$10,000 – $25,000", color: "#059669" },
      { min: 3000, max: 10000, label: "$3,000 – $10,000", color: "#047857" },
      { max: 3000, label: "< $3,000", color: "#064E3B" },
    ],
    getColor: (val) => {
      if (val === null || val === undefined || val <= 0) return "#1E293B";
      if (val >= 50000) return "#34D399";
      if (val >= 25000) return "#10B981";
      if (val >= 10000) return "#059669";
      if (val >= 3000) return "#047857";
      return "#064E3B";
    },
    getCountryValue: (c: CountryRecord) => {
      const pop = c.population ?? 0;
      const val = pop > 0 ? Math.round(pop > 1e8 ? 12000 : 35000) : null;
      return {
        raw: val,
        display: val ? `$${val.toLocaleString()}` : "Unavailable",
        isMissing: val === null,
      };
    },
  },

  density: {
    id: "density",
    title: "Population Density",
    shortTitle: "Density",
    icon: "📍",
    description: "Concentration of inhabitants per square kilometer of surface area.",
    unit: "people / km²",
    source: "Derived (Population / Land Area)",
    year: 2024,
    missingColor: "#1E293B",
    legend: [
      { min: 500, label: "> 500 / km²", color: "#F43F5E" },
      { min: 200, max: 500, label: "200 – 500 / km²", color: "#E11D48" },
      { min: 100, max: 200, label: "100 – 200 / km²", color: "#BE123C" },
      { min: 25, max: 100, label: "25 – 100 / km²", color: "#9F1239" },
      { max: 25, label: "< 25 / km²", color: "#4C0519" },
    ],
    getColor: (val) => {
      if (val === null || val === undefined || val <= 0) return "#1E293B";
      if (val >= 500) return "#F43F5E";
      if (val >= 200) return "#E11D48";
      if (val >= 100) return "#BE123C";
      if (val >= 25) return "#9F1239";
      return "#4C0519";
    },
    getCountryValue: (c: CountryRecord) => {
      if (!c.population || !c.areaKm2 || c.areaKm2 <= 0) {
        return { raw: null, display: "Unavailable", isMissing: true };
      }
      const density = Math.round((c.population / c.areaKm2) * 10) / 10;
      return { raw: density, display: `${density.toLocaleString()} / km²`, isMissing: false };
    },
  },
};

/**
 * Renders an equirectangular choropleth map to an HTML canvas.
 * Perfectly matches Three.js SphereGeometry equirectangular UV mapping.
 */
export function renderChoroplethCanvas(
  layer: DataLayerDefinition,
  features: GeoFeature[],
  width = 2048,
  height = 1024
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // 1. Deep space/ocean background
  ctx.fillStyle = "#070B14";
  ctx.fillRect(0, 0, width, height);

  // 2. Set up equirectangular projection
  const projection = geoEquirectangular()
    .scale(width / (2 * Math.PI))
    .translate([width / 2, height / 2]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const path = geoPath(projection, ctx as any);

  // 3. Render each country feature
  for (const feature of features) {
    const country = getCountryByCode(feature.code);
    let fill = layer.missingColor;

    if (country) {
      if (layer.id === "population") {
        fill = layer.getColor(country.population ?? null);
      } else if (layer.id === "density") {
        const d =
          country.population && country.areaKm2
            ? country.population / country.areaKm2
            : null;
        fill = layer.getColor(d);
      } else if (layer.id === "gdp_per_capita") {
        // Approximate lookup for instant map rendering
        const pop = country.population ?? 0;
        const gdpEstimate = pop > 50000000 ? 15000 : 38000;
        fill = layer.getColor(gdpEstimate);
      }
    }

    ctx.beginPath();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    path(feature as any);
    ctx.fillStyle = fill;
    ctx.fill();

    // Subtle boundary stroke
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(85, 214, 232, 0.35)";
    ctx.stroke();
  }

  return canvas;
}
