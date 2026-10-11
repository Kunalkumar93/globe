/**
 * Wikimedia Commons API adapter for destination imagery and media licensing metadata.
 * Retains license name, author attribution, and source file page URLs.
 */

import type { MediaAsset } from "@/types/country";

interface CacheEntry {
  data: MediaAsset[];
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export async function fetchWikimediaImages(
  query: string,
  limit = 4
): Promise<MediaAsset[]> {
  if (!query || !query.trim()) return [];

  const q = query.trim();
  const cacheKey = `${q.toLowerCase()}:${limit}`;
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      q
    )}&gsrlimit=${limit}&prop=imageinfo&iiprop=url|extmetadata|user&format=json&origin=*`;

    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent":
          "WorldSphere-Explorer/1.0 (https://github.com/worldsphere; contact@worldsphere.app)",
      },
      signal: AbortSignal.timeout(2000),
      next: { revalidate: 7200 },
    });

    if (!res.ok) {
      return [];
    }

    const data = await res.json();
    if (!data.query || !data.query.pages) {
      cache.set(cacheKey, { data: [], timestamp: Date.now() });
      return [];
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pages = Object.values(data.query.pages) as any[];
    const assets: MediaAsset[] = [];

    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info || !info.url) continue;

      // Filter out non-photo files (.svg, .tif, .webm, audio)
      let ext = "";
      try {
        const parsed = new URL(info.url);
        ext = parsed.pathname.split(".").pop()?.toLowerCase() || "";
      } catch {
        ext = info.url.split("?")[0].split(".").pop()?.toLowerCase() || "";
      }
      if (!["jpg", "jpeg", "png", "webp"].includes(ext)) continue;

      const meta = info.extmetadata || {};
      const license =
        meta.LicenseShortName?.value || meta.License?.value || "Public Domain / CC";
      const author =
        meta.Artist?.value?.replace(/<[^>]*>/g, "") || info.user || "Wikimedia Commons";

      assets.push({
        title: page.title.replace(/^File:/, "").replace(/\.[^/.]+$/, ""),
        url: info.url,
        pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
        thumbUrl: info.thumburl || info.url,
        author,
        license,
        licenseUrl: meta.LicenseUrl?.value,
        attribution: `${author} (${license})`,
      });
    }

    cache.set(cacheKey, { data: assets, timestamp: Date.now() });
    return assets;
  } catch (err) {
    console.warn(`[Wikimedia Commons] Failed to fetch images for ${q}:`, err);
    return [];
  }
}
