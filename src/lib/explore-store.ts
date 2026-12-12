"use client";

import { create } from "zustand";
import type { CountryProfile } from "@/types/country";
import { getBaselineProfile, getCountryProfile } from "./country-data";
import { getCountryByCode } from "./country-registry";

export interface SelectedPlace {
  type: "country" | "city" | "landmark";
  id: string;
  name: string;
  countryCode: string;
  description?: string;
  imageUrl?: string;
  coordinates?: { lat: number; lon: number };
  timezone?: string;
}

interface ExploreState {
  // Selection
  selectedCountryCode: string | null;
  selectedPlace: SelectedPlace | null;
  currentProfile: CountryProfile | null;
  isLoadingProfile: boolean;

  // Panel visibility
  isPanelOpen: boolean;
  activeTab: string;

  // Globe camera focus target
  cameraTarget: { lat: number; lon: number; zoom?: number } | null;

  // Active Geographic / Statistical Data Layer
  activeLayerId: import("@/types/layers").DataLayerId;

  // Actions
  selectCountry: (code: string) => Promise<void>;
  selectPlace: (place: SelectedPlace) => void;
  clearSelectedPlace: () => void;
  closePanel: () => void;
  openPanel: () => void;
  setActiveTab: (tab: string) => void;
  focusCountryOnGlobe: (code: string) => void;
  setActiveLayer: (layerId: import("@/types/layers").DataLayerId) => void;
}

export const useExploreStore = create<ExploreState>((set, get) => ({
  selectedCountryCode: null,
  selectedPlace: null,
  currentProfile: null,
  isLoadingProfile: false,
  isPanelOpen: false,
  activeTab: "overview",
  cameraTarget: null,
  activeLayerId: "none",

  setActiveLayer: (layerId) => {
    set({ activeLayerId: layerId });
  },

  selectCountry: async (code: string) => {
    const normalized = code.toUpperCase().trim();

    // Fast synchronous baseline profile
    const baseline = getBaselineProfile(normalized);
    if (!baseline) return;

    const coords = baseline.record.coordinates;

    set({
      selectedCountryCode: normalized,
      selectedPlace: null,
      currentProfile: baseline,
      isPanelOpen: true,
      isLoadingProfile: true,
      cameraTarget: coords ? { lat: coords.lat, lon: coords.lon } : null,
    });

    // Progressive enrichment: apply cover imagery & wiki summary as soon as they resolve
    try {
      const enriched = await getCountryProfile(normalized, (partial) => {
        if (get().selectedCountryCode === normalized) {
          set({ currentProfile: partial });
        }
      });
      if (enriched && get().selectedCountryCode === normalized) {
        set({
          currentProfile: enriched,
          isLoadingProfile: false,
        });
      }
    } catch {
      if (get().selectedCountryCode === normalized) {
        set({ isLoadingProfile: false });
      }
    }
  },

  selectPlace: (place: SelectedPlace) => {
    set({
      selectedPlace: place,
      cameraTarget: place.coordinates
        ? { lat: place.coordinates.lat, lon: place.coordinates.lon, zoom: 3.5 }
        : null,
    });
  },

  clearSelectedPlace: () => {
    set({ selectedPlace: null });
  },

  closePanel: () => {
    set({
      isPanelOpen: false,
      selectedPlace: null,
    });
  },

  openPanel: () => {
    if (get().selectedCountryCode) {
      set({ isPanelOpen: true });
    }
  },

  setActiveTab: (tab: string) => {
    set({ activeTab: tab });
  },

  focusCountryOnGlobe: (code: string) => {
    const country = getCountryByCode(code);
    if (country?.coordinates) {
      set({
        cameraTarget: {
          lat: country.coordinates.lat,
          lon: country.coordinates.lon,
        },
      });
    }
  },
}));
