/**
 * Country Photography & Media Adapter — Wikipedia REST media-list + Wikimedia Commons fallback.
 * Serves fast, right-sized thumbnails via /api/country-media in the browser to avoid CORS/rate-limits
 * and multi-megabyte unscaled downloads.
 */

import type { MediaAsset } from "@/types/country";

interface CacheEntry {
  data: MediaAsset[];
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<MediaAsset[]>>();
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const WIKIMEDIA_USER_AGENT =
  "WorldSphere-Explorer/1.0 (https://github.com/Kunalkumar93/globe; kunallpu9341@gmail.com)";

const EXCLUDE_PATTERN =
  /flag|map|coat[_ ]of[_ ]arms|emblem|seal|locator|orthographic|blank|icon|logo|symbol|signature|stamp|coin|banknote|battle|painting|manuscript|treaty|war|soldier|troops|tank|pottery|artifact|museum|portrait|headshot|president|minister|king|queen|emperor|refugee|jungle|slum|riot|protest|crash|accident|wreck|grave|cemetery|prison|jail|police|military|stock_exchange|pentagon|tech[_ ]park|office[_ ]park|business[_ ]park|diagram|chart|graph|\b1[0-8]\d\d\b|\b19[0-4]\d\b/i;

const SCENIC_PATTERN =
  /panorama|skyline|landscape|view|aerial|cityscape|temple|palace|park|beach|mountain|valley|river|coast|coastline|bridge|cathedral|fort|tower|monument|square|reef|island|bay|desert|forest|waterfall|lake|castle|harbor|harbour|mosque|basilica|citadel|resort|sunset|sunrise|downtown/i;

function normalizeMediaUrl(raw?: string): string {
  if (!raw) return "";
  return raw.startsWith("//") ? `https:${raw}` : raw;
}

function cleanFileTitle(rawTitle: string): string {
  return rawTitle
    .replace(/^File:/i, "")
    .replace(/_/g, " ")
    .replace(/\.[^/.]+$/, "")
    .trim();
}

interface MediaListItem {
  title?: string;
  section_id?: number;
  type?: string;
  showInGallery?: boolean;
  caption?: { text?: string };
  srcset?: Array<{ src?: string; scale?: string }>;
}

async function fetchFromWikipediaMediaList(
  wikiTitle: string,
  limit: number
): Promise<MediaAsset[]> {
  const slug = wikiTitle.trim().replace(/ /g, "_");
  if (!slug) return [];

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(
      slug
    )}`;
    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": WIKIMEDIA_USER_AGENT,
      },
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return [];
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return [];

    const data = (await res.json()) as { items?: MediaListItem[] };
    const items = data.items || [];

    const scored: Array<{ score: number; asset: MediaAsset }> = [];
    const seen = new Set<string>();

    for (const item of items) {
      if (item.type !== "image" || !item.title) continue;
      if (!/\.(jpe?g|webp)$/i.test(item.title)) continue;

      const captionText = item.caption?.text?.trim() || "";
      const combinedText = `${item.title} ${captionText}`;
      if (EXCLUDE_PATTERN.test(combinedText)) continue;

      const srcset = item.srcset || [];
      const bestSrc = normalizeMediaUrl(
        srcset[srcset.length - 1]?.src || srcset[0]?.src
      );
      const thumbSrc = normalizeMediaUrl(srcset[0]?.src || bestSrc);
      if (!bestSrc || seen.has(item.title)) continue;
      seen.add(item.title);

      let score = 0;
      if (SCENIC_PATTERN.test(combinedText)) score += 10;
      if ((item.section_id ?? 0) >= 6) score += 3;
      if (item.showInGallery) score += 2;
      if (captionText) score += 2;

      const cleanName = cleanFileTitle(item.title);
      scored.push({
        score,
        asset: {
          title: cleanName,
          url: bestSrc,
          thumbUrl: thumbSrc,
          pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(item.title)}`,
          author: "Wikimedia Commons",
          license: "CC BY-SA / Public Domain",
          attribution: captionText || cleanName,
        },
      });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.asset);
  } catch (err) {
    console.warn(`[Wikipedia MediaList] Failed for ${wikiTitle}:`, err);
    return [];
  }
}

async function fetchFromCommonsSearch(
  query: string,
  limit: number
): Promise<MediaAsset[]> {
  try {
    const fetchLimit = Math.min(Math.max(limit * 3, 10), 18);
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      `${query} filetype:bitmap`
    )}&gsrlimit=${fetchLimit}&prop=imageinfo&iiprop=url|extmetadata|user|size|mime&iiurlwidth=1200&format=json&origin=*`;

    const res = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": WIKIMEDIA_USER_AGENT,
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return [];
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return [];

    const data = await res.json();
    if (!data.query?.pages) return [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pages = Object.values(data.query.pages) as any[];
    const scored: Array<{ score: number; asset: MediaAsset }> = [];

    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info?.url) continue;
      if (info.mime && !["image/jpeg", "image/webp", "image/png"].includes(info.mime)) {
        continue;
      }
      if ((info.width && info.width < 500) || (info.height && info.height < 350)) {
        continue;
      }

      const rawTitle = String(page.title || "");
      if (EXCLUDE_PATTERN.test(rawTitle)) continue;

      const meta = info.extmetadata || {};
      const license =
        meta.LicenseShortName?.value || meta.License?.value || "Public Domain / CC";
      const author =
        meta.Artist?.value?.replace(/<[^>]*>/g, "") || info.user || "Wikimedia Commons";

      const sizedUrl = info.thumburl || info.url;
      let score = 0;
      if (SCENIC_PATTERN.test(rawTitle)) score += 10;
      if (info.width && info.height && info.width >= info.height) score += 3;

      scored.push({
        score,
        asset: {
          title: cleanFileTitle(rawTitle),
          url: sizedUrl,
          pageUrl:
            info.descriptionurl ||
            `https://commons.wikimedia.org/wiki/${encodeURIComponent(rawTitle)}`,
          thumbUrl: sizedUrl,
          author,
          license,
          licenseUrl: meta.LicenseUrl?.value,
          attribution: `${author} (${license})`,
        },
      });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.asset);
  } catch (err) {
    console.warn(`[Wikimedia Commons] Failed to fetch images for ${query}:`, err);
    return [];
  }
}

export async function fetchWikimediaImages(
  query: string,
  limit = 4,
  wikiTitle?: string
): Promise<MediaAsset[]> {
  if (!query || !query.trim()) return [];

  const q = query.trim();
  const effectiveTitle = (wikiTitle || q).trim();
  const cacheKey = `${q.toLowerCase()}:${effectiveTitle.toLowerCase()}:${limit}`;
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  if (inFlight.has(cacheKey)) {
    return inFlight.get(cacheKey)!;
  }

  const task = (async (): Promise<MediaAsset[]> => {
    // In browser environments, route via Next.js API so server User-Agent & Edge caching apply
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams({
          q,
          limit: String(limit),
        });
        if (effectiveTitle) params.set("wikiTitle", effectiveTitle);

        const res = await fetch(`/api/country-media?${params.toString()}`, {
          signal: AbortSignal.timeout(6500),
        });
        if (!res.ok) return [];
        const assets = (await res.json()) as MediaAsset[];
        if (Array.isArray(assets) && assets.length > 0) {
          cache.set(cacheKey, { data: assets, timestamp: Date.now() });
        }
        return Array.isArray(assets) ? assets : [];
      } catch (err) {
        console.warn(`[Country Media API] Failed for ${q}:`, err);
        return [];
      }
    }

    // Server-side pipeline: fast Wikipedia REST media-list first, Commons search as fallback
    const mediaListAssets = await fetchFromWikipediaMediaList(effectiveTitle, limit);
    let results = mediaListAssets;

    if (results.length < limit) {
      const commonsAssets = await fetchFromCommonsSearch(q, limit - results.length);
      const seenUrls = new Set(results.map((a) => a.url));
      for (const item of commonsAssets) {
        if (!seenUrls.has(item.url)) {
          seenUrls.add(item.url);
          results.push(item);
        }
      }
      results = results.slice(0, limit);
    }

    if (results.length > 0) {
      cache.set(cacheKey, { data: results, timestamp: Date.now() });
    }
    return results;
  })();

  inFlight.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlight.delete(cacheKey);
  }
}
