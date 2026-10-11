"use client";

import { create } from "zustand";
import type { SavedItem, VirtualTour, TourStop } from "@/types/saved";
import type { CountryRecord } from "@/types/country";
import type { DiscoveryItem } from "@/types/discovery";
import {
  getStorageData,
  saveItem,
  removeSavedItem,
  createTour as adapterCreateTour,
  deleteTour as adapterDeleteTour,
  updateTour as adapterUpdateTour,
  addStopToTour as adapterAddStop,
  removeStopFromTour as adapterRemoveStop,
  reorderTourStops as adapterReorderStops,
  resetToDefaults as adapterReset,
} from "./storage-adapter";
import { useExploreStore } from "./explore-store";

interface SavedState {
  savedItems: SavedItem[];
  tours: VirtualTour[];
  activeTour: VirtualTour | null;
  activeStopIndex: number;
  isTourActive: boolean;

  // Sync from storage
  refreshFromStorage: () => void;

  // Item Actions
  isSaved: (id: string) => boolean;
  toggleSaveCountry: (country: CountryRecord) => boolean;
  toggleSaveDestination: (item: DiscoveryItem) => boolean;
  removeItem: (id: string) => void;

  // Tour Actions
  createCustomTour: (title: string, description?: string) => VirtualTour;
  updateTourMetadata: (tourId: string, updates: { title?: string; description?: string }) => void;
  deleteTour: (tourId: string) => void;
  addStop: (tourId: string, stop: TourStop) => void;
  removeStop: (tourId: string, stopId: string) => void;
  reorderStops: (tourId: string, stopIds: string[]) => void;
  resetAllDefaults: () => void;

  // Tour Player Actions
  startTour: (tour: VirtualTour) => void;
  nextTourStop: () => void;
  prevTourStop: () => void;
  jumpToStop: (index: number) => void;
  endTour: () => void;
}

export const useSavedStore = create<SavedState>((set, get) => {
  // Initialize initial state safely
  const initial = typeof window !== "undefined" ? getStorageData() : { version: 1, savedItems: [], tours: [] };

  return {
    savedItems: initial.savedItems,
    tours: initial.tours,
    activeTour: null,
    activeStopIndex: 0,
    isTourActive: false,

    refreshFromStorage: () => {
      const data = getStorageData();
      set({ savedItems: data.savedItems, tours: data.tours });
    },

    isSaved: (id: string) => {
      return get().savedItems.some((item) => item.id === id);
    },

    toggleSaveCountry: (country: CountryRecord) => {
      const id = `country:${country.code}`;
      const currentlySaved = get().isSaved(id);

      if (currentlySaved) {
        removeSavedItem(id);
        set((s) => ({ savedItems: s.savedItems.filter((i) => i.id !== id) }));
        return false;
      } else {
        const newItem: SavedItem = {
          id,
          type: "country",
          code: country.code,
          title: country.name,
          subtitle: country.region || "Sovereign Nation",
          flagEmoji: country.flagEmoji || "🌐",
          savedAt: Date.now(),
          coordinates: country.coordinates,
        };
        saveItem(newItem);
        set((s) => ({ savedItems: [newItem, ...s.savedItems] }));
        return true;
      }
    },

    toggleSaveDestination: (item: DiscoveryItem) => {
      const id = `destination:${item.id}`;
      const currentlySaved = get().isSaved(id);

      if (currentlySaved) {
        removeSavedItem(id);
        set((s) => ({ savedItems: s.savedItems.filter((i) => i.id !== id) }));
        return false;
      } else {
        const newItem: SavedItem = {
          id,
          type: "destination",
          code: item.countryCode,
          title: item.title,
          subtitle: `${item.countryName} • ${item.category}`,
          flagEmoji: item.flagEmoji,
          imageUrl: item.imageUrl,
          savedAt: Date.now(),
        };
        saveItem(newItem);
        set((s) => ({ savedItems: [newItem, ...s.savedItems] }));
        return true;
      }
    },

    removeItem: (id: string) => {
      removeSavedItem(id);
      set((s) => ({ savedItems: s.savedItems.filter((i) => i.id !== id) }));
    },

    createCustomTour: (title: string, description: string = "") => {
      const newTour = adapterCreateTour(title, description);
      set((s) => ({ tours: [newTour, ...s.tours] }));
      return newTour;
    },

    updateTourMetadata: (tourId, updates) => {
      adapterUpdateTour(tourId, updates);
      get().refreshFromStorage();
    },

    deleteTour: (tourId) => {
      adapterDeleteTour(tourId);
      if (get().activeTour?.id === tourId) {
        get().endTour();
      }
      set((s) => ({ tours: s.tours.filter((t) => t.id !== tourId) }));
    },

    addStop: (tourId, stop) => {
      adapterAddStop(tourId, stop);
      get().refreshFromStorage();
    },

    removeStop: (tourId, stopId) => {
      adapterRemoveStop(tourId, stopId);
      get().refreshFromStorage();
    },

    reorderStops: (tourId, stopIds) => {
      adapterReorderStops(tourId, stopIds);
      get().refreshFromStorage();
    },

    resetAllDefaults: () => {
      adapterReset();
      get().refreshFromStorage();
    },

    // Interactive Virtual Tour Player
    startTour: (tour: VirtualTour) => {
      if (!tour.stops || tour.stops.length === 0) return;
      set({
        activeTour: tour,
        activeStopIndex: 0,
        isTourActive: true,
      });

      // Point camera at the first stop
      const firstStop = tour.stops[0];
      if (firstStop?.coordinates) {
        useExploreStore.setState({
          cameraTarget: {
            lat: firstStop.coordinates.lat,
            lon: firstStop.coordinates.lon,
            zoom: 3.2,
          },
          selectedCountryCode: firstStop.countryCode,
        });
      }
    },

    nextTourStop: () => {
      const { activeTour, activeStopIndex } = get();
      if (!activeTour || activeStopIndex >= activeTour.stops.length - 1) return;
      const nextIdx = activeStopIndex + 1;
      const stop = activeTour.stops[nextIdx];

      set({ activeStopIndex: nextIdx });

      if (stop?.coordinates) {
        useExploreStore.setState({
          cameraTarget: {
            lat: stop.coordinates.lat,
            lon: stop.coordinates.lon,
            zoom: 3.2,
          },
          selectedCountryCode: stop.countryCode,
        });
      }
    },

    prevTourStop: () => {
      const { activeTour, activeStopIndex } = get();
      if (!activeTour || activeStopIndex <= 0) return;
      const prevIdx = activeStopIndex - 1;
      const stop = activeTour.stops[prevIdx];

      set({ activeStopIndex: prevIdx });

      if (stop?.coordinates) {
        useExploreStore.setState({
          cameraTarget: {
            lat: stop.coordinates.lat,
            lon: stop.coordinates.lon,
            zoom: 3.2,
          },
          selectedCountryCode: stop.countryCode,
        });
      }
    },

    jumpToStop: (index: number) => {
      const { activeTour } = get();
      if (!activeTour || index < 0 || index >= activeTour.stops.length) return;
      const stop = activeTour.stops[index];

      set({ activeStopIndex: index });

      if (stop?.coordinates) {
        useExploreStore.setState({
          cameraTarget: {
            lat: stop.coordinates.lat,
            lon: stop.coordinates.lon,
            zoom: 3.2,
          },
          selectedCountryCode: stop.countryCode,
        });
      }
    },

    endTour: () => {
      set({
        activeTour: null,
        activeStopIndex: 0,
        isTourActive: false,
      });
    },
  };
});
