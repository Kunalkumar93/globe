import type {
  SavedItem,
  VirtualTour,
  StorageSchema,
  TourStop,
} from "@/types/saved";

const STORAGE_KEY = "worldsphere_storage_v1";
const STORAGE_VERSION = 1;

export const DEFAULT_TOURS: VirtualTour[] = [
  {
    id: "tour-wonders-world",
    title: "Seven Wonders of Civilization",
    description: "An extraordinary journey across the iconic architectural monuments and ancient citadels of humanity.",
    coverImageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Taj_Mahal%2C_Agra%2C_India_edit3.jpg/800px-Taj_Mahal%2C_Agra%2C_India_edit3.jpg",
    createdAt: 1710000000000,
    updatedAt: 1710000000000,
    isCustom: false,
    stops: [
      {
        id: "stop-taj-mahal",
        itemId: "destination:taj-mahal",
        title: "Taj Mahal",
        countryCode: "IND",
        flagEmoji: "🇮🇳",
        coordinates: { lat: 27.1751, lon: 78.0421 },
        notes: "Mughal ivory-white marble mausoleum on the Yamuna river.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Taj_Mahal%2C_Agra%2C_India_edit3.jpg/800px-Taj_Mahal%2C_Agra%2C_India_edit3.jpg",
      },
      {
        id: "stop-petra",
        itemId: "destination:petra-rose-city",
        title: "Petra — The Rose City",
        countryCode: "JOR",
        flagEmoji: "🇯🇴",
        coordinates: { lat: 30.3285, lon: 35.4444 },
        notes: "Nabataean city carved into pink sandstone canyon walls.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Treasury_petra_crop.jpeg/800px-Treasury_petra_crop.jpeg",
      },
      {
        id: "stop-colosseum",
        itemId: "destination:colosseum-rome",
        title: "The Colosseum",
        countryCode: "ITA",
        flagEmoji: "🇮🇹",
        coordinates: { lat: 41.8902, lon: 12.4922 },
        notes: "Ancient Roman amphitheatre completed in 80 AD.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/800px-Colosseo_2020.jpg",
      },
      {
        id: "stop-machu-picchu",
        itemId: "destination:machu-picchu",
        title: "Machu Picchu Citadel",
        countryCode: "PER",
        flagEmoji: "🇵🇪",
        coordinates: { lat: -13.1631, lon: -72.545 },
        notes: "15th-century Inca sanctuary in the high Andes ridges.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Machu_Picchu%2C_Peru.jpg/800px-Machu_Picchu%2C_Peru.jpg",
      },
      {
        id: "stop-pyramids",
        itemId: "destination:great-pyramids-giza",
        title: "Great Pyramids of Giza",
        countryCode: "EGY",
        flagEmoji: "🇪🇬",
        coordinates: { lat: 29.9792, lon: 31.1342 },
        notes: "Ancient Fourth Dynasty pyramids surviving for 4,500 years.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Kheops-Pyramid.jpg/800px-Kheops-Pyramid.jpg",
      },
    ],
  },
  {
    id: "tour-pacific-rim",
    title: "Pacific Rim Exploration",
    description: "From Tokyo's futuristic skyline to the Great Barrier Reef and New Zealand's glacial fjords.",
    coverImageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Hardy_Reef_Australia.jpg/800px-Hardy_Reef_Australia.jpg",
    createdAt: 1710000000000,
    updatedAt: 1710000000000,
    isCustom: false,
    stops: [
      {
        id: "stop-tokyo",
        itemId: "country:JPN",
        title: "Tokyo Metropolis",
        countryCode: "JPN",
        flagEmoji: "🇯🇵",
        coordinates: { lat: 35.6762, lon: 139.6503 },
        notes: "Megacity of 37 million inhabitants blending ancient shrines and technology.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Skyscrapers_of_Shinjuku_2009_January.jpg/800px-Skyscrapers_of_Shinjuku_2009_January.jpg",
      },
      {
        id: "stop-reef",
        itemId: "destination:great-barrier-reef",
        title: "Great Barrier Reef",
        countryCode: "AUS",
        flagEmoji: "🇦🇺",
        coordinates: { lat: -18.2871, lon: 147.6992 },
        notes: "The largest living coral reef structure visible from space.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Hardy_Reef_Australia.jpg/800px-Hardy_Reef_Australia.jpg",
      },
      {
        id: "stop-nz",
        itemId: "country:NZL",
        title: "Aotearoa / New Zealand",
        countryCode: "NZL",
        flagEmoji: "🇳🇿",
        coordinates: { lat: -40.9006, lon: 174.886 },
        notes: "Dramatic glacial peaks, Māori living heritage, and volcanic geothermal lakes.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/All_Blacks_Haka_before_France_clash.jpg/800px-All_Blacks_Haka_before_France_clash.jpg",
      },
    ],
  },
];

/**
 * Reads local storage with defensive parsing and schema migration.
 */
export function getStorageData(): StorageSchema {
  if (typeof window === "undefined") {
    return { version: STORAGE_VERSION, savedItems: [], tours: DEFAULT_TOURS };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: StorageSchema = {
        version: STORAGE_VERSION,
        savedItems: [],
        tours: DEFAULT_TOURS,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const parsed: StorageSchema = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.savedItems)) {
      throw new Error("Invalid schema structure");
    }

    // Ensure default tours exist if empty
    if (!parsed.tours || parsed.tours.length === 0) {
      parsed.tours = DEFAULT_TOURS;
    }

    return parsed;
  } catch (err) {
    console.warn("Storage parsing error, falling back to clean state:", err);
    return { version: STORAGE_VERSION, savedItems: [], tours: DEFAULT_TOURS };
  }
}

/**
 * Commits storage schema to localStorage and dispatches sync event.
 */
function setStorageData(data: StorageSchema): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event("worldsphere:storage_change"));
  } catch (err) {
    console.error("Failed to commit to localStorage:", err);
  }
}

// ==================== SAVED ITEMS OPERATIONS ====================

export function getSavedItems(): SavedItem[] {
  return getStorageData().savedItems;
}

export function isItemSaved(id: string): boolean {
  const items = getSavedItems();
  return items.some((item) => item.id === id);
}

export function saveItem(item: SavedItem): boolean {
  const data = getStorageData();
  const exists = data.savedItems.some((i) => i.id === item.id);
  if (!exists) {
    data.savedItems = [item, ...data.savedItems];
    setStorageData(data);
    return true;
  }
  return false;
}

export function removeSavedItem(id: string): boolean {
  const data = getStorageData();
  const beforeCount = data.savedItems.length;
  data.savedItems = data.savedItems.filter((i) => i.id !== id);
  if (data.savedItems.length !== beforeCount) {
    setStorageData(data);
    return true;
  }
  return false;
}

export function toggleSaveItem(item: SavedItem): boolean {
  if (isItemSaved(item.id)) {
    removeSavedItem(item.id);
    return false; // Now unsaved
  } else {
    saveItem(item);
    return true; // Now saved
  }
}

// ==================== VIRTUAL TOURS OPERATIONS ====================

export function getTours(): VirtualTour[] {
  return getStorageData().tours;
}

export function getTourById(id: string): VirtualTour | undefined {
  return getTours().find((t) => t.id === id);
}

export function createTour(
  title: string,
  description: string = "",
  initialStops: TourStop[] = []
): VirtualTour {
  const data = getStorageData();
  const newTour: VirtualTour = {
    id: `tour-custom-${Date.now()}`,
    title: title.trim() || "Untitled Expedition",
    description: description.trim(),
    stops: initialStops,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isCustom: true,
  };

  data.tours = [newTour, ...data.tours];
  setStorageData(data);
  return newTour;
}

export function updateTour(
  tourId: string,
  updates: Partial<Pick<VirtualTour, "title" | "description" | "coverImageUrl">>
): boolean {
  const data = getStorageData();
  const idx = data.tours.findIndex((t) => t.id === tourId);
  if (idx !== -1) {
    data.tours[idx] = {
      ...data.tours[idx],
      ...updates,
      updatedAt: Date.now(),
    };
    setStorageData(data);
    return true;
  }
  return false;
}

export function deleteTour(tourId: string): boolean {
  const data = getStorageData();
  const beforeCount = data.tours.length;
  data.tours = data.tours.filter((t) => t.id !== tourId);
  if (data.tours.length !== beforeCount) {
    setStorageData(data);
    return true;
  }
  return false;
}

export function addStopToTour(tourId: string, stop: TourStop): boolean {
  const data = getStorageData();
  const tour = data.tours.find((t) => t.id === tourId);
  if (tour) {
    tour.stops.push(stop);
    tour.updatedAt = Date.now();
    setStorageData(data);
    return true;
  }
  return false;
}

export function removeStopFromTour(tourId: string, stopId: string): boolean {
  const data = getStorageData();
  const tour = data.tours.find((t) => t.id === tourId);
  if (tour) {
    tour.stops = tour.stops.filter((s) => s.id !== stopId);
    tour.updatedAt = Date.now();
    setStorageData(data);
    return true;
  }
  return false;
}

export function reorderTourStops(tourId: string, orderedStopIds: string[]): boolean {
  const data = getStorageData();
  const tour = data.tours.find((t) => t.id === tourId);
  if (tour) {
    const stopMap = new Map(tour.stops.map((s) => [s.id, s]));
    const reordered: TourStop[] = [];

    for (const id of orderedStopIds) {
      const stop = stopMap.get(id);
      if (stop) reordered.push(stop);
    }

    tour.stops = reordered;
    tour.updatedAt = Date.now();
    setStorageData(data);
    return true;
  }
  return false;
}

export function resetToDefaults(): void {
  const initial: StorageSchema = {
    version: STORAGE_VERSION,
    savedItems: [],
    tours: DEFAULT_TOURS,
  };
  setStorageData(initial);
}
