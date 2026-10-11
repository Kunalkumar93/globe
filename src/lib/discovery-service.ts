import type {
  DiscoveryItem,
  DiscoveryCategory,
  RankingCategory,
} from "@/types/discovery";
import discoveryData from "@/data/discovery-items.json";
import rankingsData from "@/data/rankings.json";

const discoveryItems: DiscoveryItem[] = discoveryData as DiscoveryItem[];
const rankingsList: RankingCategory[] = rankingsData as RankingCategory[];

export function getAllDiscoveryItems(): DiscoveryItem[] {
  return discoveryItems;
}

export function getDiscoveryItemsByCategory(
  category: DiscoveryCategory | "all"
): DiscoveryItem[] {
  if (category === "all") return discoveryItems;
  return discoveryItems.filter((item) => item.category === category);
}

export function getDiscoveryItemsByCountry(countryCode: string): DiscoveryItem[] {
  const code = countryCode.toUpperCase();
  return discoveryItems.filter((item) => item.countryCode.toUpperCase() === code);
}

export function searchDiscoveryItems(
  query: string,
  category: DiscoveryCategory | "all" = "all",
  region: string = "all"
): DiscoveryItem[] {
  const q = query.trim().toLowerCase();
  return discoveryItems.filter((item) => {
    const matchesCategory = category === "all" || item.category === category;
    const matchesRegion =
      region === "all" || (item.region && item.region.toLowerCase() === region.toLowerCase());

    if (!matchesCategory || !matchesRegion) return false;
    if (!q) return true;

    return (
      item.title.toLowerCase().includes(q) ||
      item.countryName.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      (item.location && item.location.toLowerCase().includes(q)) ||
      (item.highlights && item.highlights.some((h) => h.toLowerCase().includes(q)))
    );
  });
}

export function getAllRankings(): RankingCategory[] {
  return rankingsList;
}

export function getRankingById(id: string): RankingCategory | undefined {
  return rankingsList.find((r) => r.id === id);
}
