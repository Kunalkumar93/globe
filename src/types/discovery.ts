export type DiscoveryCategory =
  | "landmark"
  | "natural-wonder"
  | "city"
  | "cuisine"
  | "festival"
  | "culture";

export interface DiscoveryItem {
  id: string;
  title: string;
  countryCode: string;
  countryName: string;
  flagEmoji: string;
  category: DiscoveryCategory;
  summary: string;
  imageUrl?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  sourceUrl?: string;
  region?: string;
  location?: string;
  highlights?: string[];
}

export interface RankingItem {
  rank: number;
  countryCode: string;
  countryName: string;
  flagEmoji: string;
  region: string;
  value: number;
  formattedValue: string;
  contextNote?: string;
}

export interface RankingCategory {
  id: string;
  title: string;
  shortTitle: string;
  icon: string;
  description: string;
  metric: string;
  unit: string;
  source: string;
  year: number;
  entityType: string;
  items: RankingItem[];
}
