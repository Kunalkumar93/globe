import type { NextRequest } from "next/server";
import { fetchWikimediaImages } from "@/lib/api-clients/wikimedia";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q")?.trim() || "";
  const wikiTitle = searchParams.get("wikiTitle")?.trim() || undefined;
  const limitParam = Number(searchParams.get("limit") || "4");
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 8) : 4;

  if (!q) {
    return Response.json([], { status: 400 });
  }

  const assets = await fetchWikimediaImages(q, limit, wikiTitle);

  return Response.json(assets, {
    headers: {
      "Cache-Control":
        assets.length > 0
          ? "public, s-maxage=86400, stale-while-revalidate=604800"
          : "no-store",
    },
  });
}
