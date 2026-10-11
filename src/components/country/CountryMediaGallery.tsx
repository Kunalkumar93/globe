/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import type { MediaAsset } from "@/types/country";

interface CountryMediaGalleryProps {
  countryName: string;
  media: MediaAsset[];
}

export default function CountryMediaGallery({
  countryName,
  media,
}: CountryMediaGalleryProps) {
  if (media.length === 0) {
    return (
      <div className="ws-panel p-8 text-center text-sm text-[#94A3B8]">
        No open-license photographic media currently retrieved for {countryName}.
      </div>
    );
  }

  return (
    <div className="ws-panel p-6 md:p-8">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--color-border)]">
        <div>
          <h3 className="text-lg font-bold text-[#E8EEF7]">
            Visual Discovery & Media
          </h3>
          <p className="text-xs text-[#94A3B8] mt-1">
            Open-access licensed photography from Wikimedia Commons.
          </p>
        </div>

        <span className="text-xs font-mono text-[#55D6E8]">
          Wikimedia Commons API
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {media.map((asset, idx) => (
          <div
            key={idx}
            className="group rounded-[var(--radius-lg)] overflow-hidden border border-[var(--color-border)] bg-[#152236]/60 flex flex-col justify-between hover:border-[#55D6E8]/40 transition-all shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
          >
            <div className="relative aspect-video sm:aspect-square overflow-hidden bg-[#070B14]">
              <img
                src={asset.thumbUrl || asset.url}
                alt={asset.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>

            <div className="p-3 flex flex-col justify-between flex-1">
              <h4 className="text-xs font-semibold text-[#E8EEF7] line-clamp-1 group-hover:text-[#55D6E8] transition-colors">
                {asset.title}
              </h4>

              <div className="mt-3 pt-2 border-t border-[var(--color-border)] flex items-center justify-between text-[10px] text-[#94A3B8]">
                <span className="truncate max-w-[120px]" title={asset.author}>
                  By {asset.author || "Wikimedia"}
                </span>

                <span className="px-1.5 py-0.5 rounded bg-[#070B14]/80 text-[#55D6E8] font-mono shrink-0">
                  {asset.license || "CC"}
                </span>
              </div>

              <div className="mt-2 text-right">
                <a
                  href={asset.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-[#55D6E8] hover:underline"
                >
                  Commons Page ↗
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
