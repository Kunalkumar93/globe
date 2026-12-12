/**
 * Wikipedia REST API adapter for encyclopedic summaries and article links.
 * Treats Wikipedia as optional enrichment — handles missing pages, timeouts, and rate limits gracefully.
 */

import type { WikiSummary } from "@/types/country";

interface CacheEntry {
  data: WikiSummary | null;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export async function fetchWikiSummary(
  articleTitle: string
): Promise<WikiSummary | null> {
  if (!articleTitle || !articleTitle.trim()) return null;

  const title = articleTitle.trim().replace(/ /g, "_");
  const cacheKey = title.toLowerCase();
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      title
    )}`;
    const headers: Record<string, string> = { Accept: "application/json" };
    if (typeof window === "undefined") {
      headers["User-Agent"] =
        "WorldSphere-Explorer/1.0 (https://github.com/Kunalkumar93/globe; kunallpu9341@gmail.com)";
    }

    const res = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 7200 },
    });

    if (!res.ok) {
      if (res.status === 404) {
        cache.set(cacheKey, { data: null, timestamp: Date.now() });
      }
      return null;
    }

    const data = await res.json();
    if (!data.extract || data.type === "disambiguation") {
      cache.set(cacheKey, { data: null, timestamp: Date.now() });
      return null;
    }

    const summary: WikiSummary = {
      extract: data.extract,
      articleUrl:
        data.content_urls?.desktop?.page ||
        `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`,
      thumbnail: data.thumbnail
        ? {
            url: data.thumbnail.source,
            width: data.thumbnail.width,
            height: data.thumbnail.height,
          }
        : undefined,
      retrieved: new Date().toISOString(),
    };

    cache.set(cacheKey, { data: summary, timestamp: Date.now() });
    return summary;
  } catch (err) {
    console.warn(`[Wikipedia API] Failed to fetch summary for ${title}:`, err);
    return null;
  }
}
