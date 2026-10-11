export interface ComparableMetric {
  id: string;
  label: string;
  category: "demographics" | "economy" | "health" | "geography";
  unit: string;
  source: string;
  formatValue: (val: number | string | null | undefined) => string;
  getValue: (profile: import("./country").CountryProfile) => {
    raw: number | null;
    display: string;
    year?: number | string;
    isMissing: boolean;
  };
  higherIsBetter?: boolean;
}
