export type SavedItemType = "country" | "destination";

export interface SavedItem {
  id: string; // e.g. "country:JPN" or "destination:mount-fuji"
  type: SavedItemType;
  code: string; // canonical ISO alpha-3 country code
  title: string;
  subtitle: string;
  flagEmoji: string;
  imageUrl?: string;
  savedAt: number;
  coordinates?: { lat: number; lon: number };
}

export interface TourStop {
  id: string;
  itemId: string;
  title: string;
  countryCode: string;
  flagEmoji: string;
  coordinates: { lat: number; lon: number };
  notes?: string;
  imageUrl?: string;
}

export interface VirtualTour {
  id: string;
  title: string;
  description: string;
  stops: TourStop[];
  createdAt: number;
  updatedAt: number;
  isCustom?: boolean;
  coverImageUrl?: string;
}

export interface StorageSchema {
  version: number;
  savedItems: SavedItem[];
  tours: VirtualTour[];
}
