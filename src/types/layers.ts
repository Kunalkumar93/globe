import type { CountryRecord } from "./country";

export type DataLayerId = "none" | "population" | "gdp_per_capita" | "density";

export interface LegendStep {
  min?: number;
  max?: number;
  label: string;
  color: string;
}

export interface DataLayerDefinition {
  id: DataLayerId;
  title: string;
  shortTitle: string;
  icon: string;
  description: string;
  unit: string;
  source: string;
  year: number | string;
  legend: LegendStep[];
  missingColor: string;
  getColor: (val: number | null | undefined) => string;
  getCountryValue: (country: CountryRecord) => {
    raw: number | null;
    display: string;
    isMissing: boolean;
  };
}
