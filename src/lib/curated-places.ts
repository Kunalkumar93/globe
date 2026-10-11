/**
 * Curated discovery content: Cities, Landmarks, Cuisine, Culture, and National Emblems.
 * Sourced from verified public records with image links and geographic coordinates.
 */

export interface PlaceItem {
  id: string;
  name: string;
  nativeName?: string;
  countryCode: string;
  category: "city" | "landmark" | "cuisine" | "festival" | "nature";
  summary: string;
  imageUrl: string;
  imageCaption?: string;
  imageAuthor?: string;
  imageLicense?: string;
  coordinates?: { lat: number; lon: number };
  highlight?: string;
  details?: Record<string, string>;
}

export interface NationalIdentity {
  anthemTitle: string;
  anthemNativeTitle?: string;
  anthemAudioUrl?: string;
  emblemEmoji?: string;
  emblemName?: string;
  nativeNameVariant?: string;
}

const NATIONAL_IDENTITIES: Record<string, NationalIdentity> = {
  JPN: {
    anthemTitle: "Kimi ga Yo",
    anthemNativeTitle: "君が代",
    emblemEmoji: "🏵️",
    emblemName: "Imperial Chrysanthemum Seal",
    nativeNameVariant: "日本 (Nihon / Nippon)",
  },
  USA: {
    anthemTitle: "The Star-Spangled Banner",
    emblemEmoji: "🦅",
    emblemName: "Great Seal of the United States",
    nativeNameVariant: "United States of America",
  },
  FRA: {
    anthemTitle: "La Marseillaise",
    emblemEmoji: "🐓",
    emblemName: "Marianne & Gallic Rooster",
    nativeNameVariant: "République française",
  },
  DEU: {
    anthemTitle: "Deutschlandlied",
    emblemEmoji: "🦅",
    emblemName: "Bundesadler (Federal Eagle)",
    nativeNameVariant: "Bundesrepublik Deutschland",
  },
  IND: {
    anthemTitle: "Jana Gana Mana",
    anthemNativeTitle: "जन गण मन",
    emblemEmoji: "🦁",
    emblemName: "Lion Capital of Ashoka",
    nativeNameVariant: "भारत (Bhārat)",
  },
  GBR: {
    anthemTitle: "God Save the King",
    emblemEmoji: "👑",
    emblemName: "Royal Coat of Arms",
    nativeNameVariant: "United Kingdom",
  },
  BRA: {
    anthemTitle: "Hino Nacional Brasileiro",
    emblemEmoji: "⭐",
    emblemName: "National Coat of Arms",
    nativeNameVariant: "Brasil",
  },
  ITA: {
    anthemTitle: "Il Canto degli Italiani",
    emblemEmoji: "⭐",
    emblemName: "Emblem of Italy (Stella d'Italia)",
    nativeNameVariant: "Repubblica Italiana",
  },
  ESP: {
    anthemTitle: "Marcha Real",
    emblemEmoji: "🏰",
    emblemName: "Coat of Arms of Spain",
    nativeNameVariant: "España",
  },
  RUS: {
    anthemTitle: "State Anthem of the Russian Federation",
    anthemNativeTitle: "Государственный гимн",
    emblemEmoji: "🦅",
    emblemName: "Double-headed Eagle",
    nativeNameVariant: "Россия (Rossiya)",
  },
  CAN: {
    anthemTitle: "O Canada",
    emblemEmoji: "🍁",
    emblemName: "Maple Leaf & Royal Arms",
    nativeNameVariant: "Canada",
  },
  AUS: {
    anthemTitle: "Advance Australia Fair",
    emblemEmoji: "🦘",
    emblemName: "Commonwealth Coat of Arms",
    nativeNameVariant: "Commonwealth of Australia",
  },
  CHN: {
    anthemTitle: "March of the Volunteers",
    anthemNativeTitle: "义勇军进行曲",
    emblemEmoji: "⭐",
    emblemName: "National Emblem of the PRC",
    nativeNameVariant: "中国 (Zhōngguó)",
  },
  EGY: {
    anthemTitle: "Bilady, Bilady, Bilady",
    anthemNativeTitle: "بلادي بلادي بلادي",
    emblemEmoji: "🦅",
    emblemName: "Eagle of Saladin",
    nativeNameVariant: "مصر (Miṣr)",
  },
};

const CURATED_PLACES: PlaceItem[] = [
  // --- JAPAN ---
  {
    id: "jpn-city-tokyo",
    name: "Tokyo",
    nativeName: "東京都",
    countryCode: "JPN",
    category: "city",
    summary: "The vibrant capital of Japan, blending ultramodern skyscrapers with historic temples and cutting-edge gastronomy.",
    imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Shinjuku district skyline at twilight",
    imageAuthor: "Unsplash / Jezael Melgoza",
    imageLicense: "Unsplash License",
    coordinates: { lat: 35.6762, lon: 139.6503 },
    highlight: "Metropolis",
    details: { Population: "14.1 Million", Region: "Kantō", KnownFor: "Shibuya Crossing, Skytree, Tsukiji" },
  },
  {
    id: "jpn-city-kyoto",
    name: "Kyoto",
    nativeName: "京都市",
    countryCode: "JPN",
    category: "city",
    summary: "Japan's imperial capital for over a millennium, famed for classical Buddhist temples, traditional wooden machiya, and gardens.",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Traditional Gion alley and Yasaka Pagoda",
    imageAuthor: "Unsplash / Sorasak",
    imageLicense: "Unsplash License",
    coordinates: { lat: 35.0116, lon: 135.7681 },
    highlight: "Cultural Capital",
    details: { Population: "1.46 Million", Region: "Kansai", UNESCO: "17 World Heritage Sites" },
  },
  {
    id: "jpn-city-osaka",
    name: "Osaka",
    nativeName: "大阪市",
    countryCode: "JPN",
    category: "city",
    summary: "A bustling port city and commercial hub renowned for its lively street food culture, nightlife, and historic castle.",
    imageUrl: "https://images.unsplash.com/photo-1590559899731-a382839e5549?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Dotonbori canal neon signboards",
    imageAuthor: "Unsplash / Nomadic Julien",
    imageLicense: "Unsplash License",
    coordinates: { lat: 34.6937, lon: 135.5023 },
    highlight: "Culinary Capital",
    details: { Population: "2.75 Million", Region: "Kansai", FamousDish: "Takoyaki & Okonomiyaki" },
  },
  {
    id: "jpn-landmark-fuji",
    name: "Mount Fuji",
    nativeName: "富士山",
    countryCode: "JPN",
    category: "landmark",
    summary: "An iconic, snow-capped active stratovolcano and UNESCO World Heritage site standing 3,776 meters tall.",
    imageUrl: "https://images.unsplash.com/photo-1578637387939-43c525550085?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Chureito Pagoda with Mount Fuji in the background",
    imageAuthor: "Unsplash / David Edelstein",
    imageLicense: "Unsplash License",
    coordinates: { lat: 35.3606, lon: 138.7274 },
    highlight: "Highest Peak (3,776m)",
    details: { Elevation: "3,776 m", Type: "Stratovolcano", UNESCO: "Inscribed 2013" },
  },
  {
    id: "jpn-landmark-inari",
    name: "Fushimi Inari-taisha",
    nativeName: "伏見稲荷大社",
    countryCode: "JPN",
    category: "landmark",
    summary: "The head Shinto shrine of Inari, famous for its mesmerizing path of thousands of vibrant vermilion torii gates winding up the sacred mountain.",
    imageUrl: "https://images.unsplash.com/photo-1478436127897-769e00d0c71e?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Senbon Torii pathway of vermilion gates",
    imageAuthor: "Unsplash / Su San Lee",
    imageLicense: "Unsplash License",
    coordinates: { lat: 34.9671, lon: 135.7727 },
    highlight: "Shinto Shrine",
    details: { Founded: "711 AD", Deity: "Inari (Rice & Agriculture)", Location: "Kyoto" },
  },
  {
    id: "jpn-cuisine-sushi",
    name: "Edomae Sushi",
    nativeName: "寿司",
    countryCode: "JPN",
    category: "cuisine",
    summary: "Vinegared seasoned rice paired with raw or cured seafood, celebrated worldwide as an art form of Japanese culinary discipline.",
    imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Nigiri sushi selection with wasabi",
    imageAuthor: "Unsplash / Jakub Dziubak",
    imageLicense: "Unsplash License",
    highlight: "Traditional Dish",
    details: { Origins: "Edo Period (Tokyo)", CoreIngredients: "Shari rice, raw fish, wasabi" },
  },
  {
    id: "jpn-cuisine-ramen",
    name: "Ramen",
    nativeName: "ラーメン",
    countryCode: "JPN",
    category: "cuisine",
    summary: "Wheat noodles served in rich broth flavored with shoyu, miso, or tonkotsu pork bone, garnished with chashu pork, scallions, and nitamago egg.",
    imageUrl: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Artisanal tonkotsu ramen bowl",
    imageAuthor: "Unsplash / Mgg Vitchakorn",
    imageLicense: "Unsplash License",
    highlight: "National Comfort Food",
    details: { Varieties: "Shoyu, Shio, Miso, Tonkotsu", Origin: "Adapted early 20th century" },
  },

  // --- FRANCE ---
  {
    id: "fra-city-paris",
    name: "Paris",
    countryCode: "FRA",
    category: "city",
    summary: "The City of Light, globally renowned for art, fashion, gastronomy, architecture, and iconic landmarks along the Seine River.",
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Eiffel Tower viewed over Parisian rooftops",
    imageAuthor: "Unsplash / Chris Karidis",
    imageLicense: "Unsplash License",
    coordinates: { lat: 48.8566, lon: 2.3522 },
    highlight: "Capital City",
    details: { Population: "2.16 Million", Region: "Île-de-France", FamousFor: "Louvre, Eiffel Tower, Notre-Dame" },
  },
  {
    id: "fra-landmark-eiffel",
    name: "Eiffel Tower",
    nativeName: "Tour Eiffel",
    countryCode: "FRA",
    category: "landmark",
    summary: "Gustave Eiffel's 330-meter wrought-iron lattice tower constructed for the 1889 Exposition Universelle, now the global emblem of France.",
    imageUrl: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Eiffel Tower against golden hour sky",
    imageAuthor: "Unsplash / Anthony DELANOIX",
    imageLicense: "Unsplash License",
    coordinates: { lat: 48.8584, lon: 2.2945 },
    highlight: "Monument (330m)",
    details: { Completed: "1889", Architect: "Gustave Eiffel", Material: "Puddled iron" },
  },

  // --- INDIA ---
  {
    id: "ind-city-delhi",
    name: "New Delhi",
    nativeName: "नई दिल्ली",
    countryCode: "IND",
    category: "city",
    summary: "The vibrant capital territory of India, bearing centuries of monumental Mughal and British imperial history alongside modern governance.",
    imageUrl: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80",
    imageCaption: "India Gate ceremonial boulevard",
    imageAuthor: "Unsplash / Naveen Saxena",
    imageLicense: "Unsplash License",
    coordinates: { lat: 28.6139, lon: 77.209 },
    highlight: "Capital City",
    details: { Population: "33 Million (Metro)", Region: "National Capital Region", Landmarks: "Red Fort, Qutub Minar, Humayun's Tomb" },
  },
  {
    id: "ind-landmark-taj",
    name: "Taj Mahal",
    nativeName: "ताज महल",
    countryCode: "IND",
    category: "landmark",
    summary: "An ivory-white marble mausoleum on the Yamuna river in Agra, commissioned in 1632 by Mughal emperor Shah Jahan for his wife Mumtaz Mahal.",
    imageUrl: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Taj Mahal reflected in the central pool",
    imageAuthor: "Unsplash / Jovyn Chamb",
    imageLicense: "Unsplash License",
    coordinates: { lat: 27.1751, lon: 78.0421 },
    highlight: "Wonder of the World",
    details: { Completed: "1648", ArchitecturalStyle: "Mughal Architecture", UNESCO: "Inscribed 1983" },
  },

  // --- UNITED STATES ---
  {
    id: "usa-city-nyc",
    name: "New York City",
    countryCode: "USA",
    category: "city",
    summary: "The most populous city in the United States and a worldwide epicenter of commerce, finance, culture, entertainment, and diplomacy.",
    imageUrl: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Lower Manhattan skyline and Brooklyn Bridge",
    imageAuthor: "Unsplash / Lerone Pieters",
    imageLicense: "Unsplash License",
    coordinates: { lat: 40.7128, lon: -74.006 },
    highlight: "Global Financial Center",
    details: { Population: "8.3 Million", State: "New York", Boroughs: "Manhattan, Brooklyn, Queens, Bronx, Staten Island" },
  },
  {
    id: "usa-landmark-canyon",
    name: "Grand Canyon",
    countryCode: "USA",
    category: "landmark",
    summary: "A colossal, steep-sided canyon carved by the Colorado River in Arizona, revealing two billion years of Earth's geological history.",
    imageUrl: "https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?auto=format&fit=crop&w=800&q=80",
    imageCaption: "Grand Canyon South Rim vista",
    imageAuthor: "Unsplash / Alan Carrillo",
    imageLicense: "Unsplash License",
    coordinates: { lat: 36.0544, lon: -112.1401 },
    highlight: "Natural Wonder (446 km long)",
    details: { Depth: "Up to 1,800 m", Length: "446 km", State: "Arizona" },
  },
];

/**
 * Returns national identity symbols (anthem, emblem, native name) for a country.
 */
export function getNationalIdentity(countryCode: string): NationalIdentity {
  const code = countryCode.toUpperCase();
  return (
    NATIONAL_IDENTITIES[code] || {
      anthemTitle: `National Anthem of ${code}`,
      emblemEmoji: "🌐",
      emblemName: "National Coat of Arms",
      nativeNameVariant: undefined,
    }
  );
}

/**
 * Returns curated items (cities, landmarks, cuisine) for a country code.
 */
export function getCuratedPlacesForCountry(countryCode: string): PlaceItem[] {
  const code = countryCode.toUpperCase();
  return CURATED_PLACES.filter((p) => p.countryCode === code);
}

/**
 * Returns a single place item by ID.
 */
export function getPlaceItemById(id: string): PlaceItem | undefined {
  return CURATED_PLACES.find((p) => p.id === id);
}

/**
 * Top featured global destinations shown on the homepage strip.
 */
export const HOMEPAGE_FEATURED_DESTINATIONS = [
  {
    id: "dest-santorini",
    title: "Santorini",
    subtitle: "Greece",
    countryCode: "GRC",
    imageUrl: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "dest-machu-picchu",
    title: "Machu Picchu",
    subtitle: "Peru",
    countryCode: "PER",
    imageUrl: "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "dest-kyoto",
    title: "Kyoto",
    subtitle: "Japan",
    countryCode: "JPN",
    imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "dest-banff",
    title: "Banff National Park",
    subtitle: "Canada",
    countryCode: "CAN",
    imageUrl: "https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "dest-serengeti",
    title: "Serengeti",
    subtitle: "Tanzania",
    countryCode: "TZA",
    imageUrl: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80",
  },
];
