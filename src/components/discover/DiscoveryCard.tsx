"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DiscoveryItem, DiscoveryCategory } from "@/types/discovery";
import { useExploreStore } from "@/lib/explore-store";
import { useSavedStore } from "@/lib/saved-store";

const CATEGORY_META: Record<
  DiscoveryCategory,
  { label: string; icon: string; badgeClass: string }
> = {
  landmark: {
    label: "Historic Landmark",
    icon: "🏛️",
    badgeClass: "bg-[#0284C7]/20 text-[#38BDF8] border-[#38BDF8]/40",
  },
  "natural-wonder": {
    label: "Natural Wonder",
    icon: "🌋",
    badgeClass: "bg-[#059669]/20 text-[#34D399] border-[#34D399]/40",
  },
  city: {
    label: "Global City",
    icon: "🌆",
    badgeClass: "bg-[#7C3AED]/20 text-[#A78BFA] border-[#A78BFA]/40",
  },
  cuisine: {
    label: "Gastronomy",
    icon: "🍲",
    badgeClass: "bg-[#D97706]/20 text-[#FBBF24] border-[#FBBF24]/40",
  },
  festival: {
    label: "Festival & Tradition",
    icon: "🎉",
    badgeClass: "bg-[#E11D48]/20 text-[#FB7185] border-[#FB7185]/40",
  },
  culture: {
    label: "Living Culture",
    icon: "🎭",
    badgeClass: "bg-[#0D9488]/20 text-[#2DD4BF] border-[#2DD4BF]/40",
  },
};

export default function DiscoveryCard({ item }: { item: DiscoveryItem }) {
  const router = useRouter();
  const selectCountry = useExploreStore((s) => s.selectCountry);
  const { isSaved: checkIsSaved, toggleSaveDestination } = useSavedStore();
  const isSaved = checkIsSaved(`destination:${item.id}`);
  const [imageError, setImageError] = useState(false);
  const meta = CATEGORY_META[item.category] || {
    label: item.category,
    icon: "🌐",
    badgeClass: "bg-slate-800 text-slate-300 border-slate-700",
  };

  const handleExploreOnGlobe = () => {
    selectCountry(item.countryCode);
    router.push("/");
  };

  return (
    <article className="group ws-panel rounded-[var(--radius-lg)] border border-[var(--color-border)] hover:border-[#55D6E8]/50 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_8px_32px_rgba(0,0,0,0.6),0_0_20px_rgba(85,214,232,0.15)] hover:-translate-y-1">
      {/* Media Banner */}
      <div className="relative w-full h-48 bg-[#0B1320] overflow-hidden">
        {item.imageUrl && !imageError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.title}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F1D33] to-[#070B14] p-4 text-center">
            <span className="text-4xl mb-2">{meta.icon}</span>
            <span className="text-xs font-mono text-[#94A3B8]">
              {item.title}
            </span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#101B2C] via-transparent to-black/40 pointer-events-none" />

        {/* Category Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md shadow-sm ${meta.badgeClass}`}
          >
            <span>{meta.icon}</span>
            <span>{meta.label}</span>
          </span>
        </div>

        {/* Country Badge */}
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-[#070B14]/80 text-[#E8EEF7] border border-[var(--color-border)] backdrop-blur-md shadow-sm">
            <span>{item.flagEmoji}</span>
            <span>{item.countryName}</span>
          </span>
        </div>

        {/* Location Caption */}
        {item.location && (
          <div className="absolute bottom-2 left-3 right-3 text-[11px] font-mono text-[#94A3B8] truncate flex items-center gap-1">
            <span>📍</span>
            <span>{item.location}</span>
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors leading-tight mb-2">
          {item.title}
        </h3>

        <p className="text-xs text-[#94A3B8] leading-relaxed line-clamp-3 mb-4 flex-1">
          {item.summary}
        </p>

        {/* Feature Highlights */}
        {item.highlights && item.highlights.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {item.highlights.map((h, i) => (
              <span
                key={i}
                className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#152236] text-[#A5C0E0] border border-[var(--color-border)]"
              >
                {h}
              </span>
            ))}
          </div>
        )}

        {/* Attribution & Media Credit */}
        {item.imageCredit && (
          <div className="text-[10px] text-[#64748B] font-mono truncate mb-4">
            Photo: {item.imageCredit}
          </div>
        )}

        {/* Actions Footer */}
        <div className="pt-3 border-t border-[var(--color-border)]/60 flex items-center justify-between gap-2">
          <button
            onClick={handleExploreOnGlobe}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/30 hover:bg-[#55D6E8] hover:text-[#070B14] transition-all shadow-sm cursor-pointer"
          >
            <span>🌐</span>
            <span>Globe</span>
          </button>

          <Link
            href={`/country/${item.countryCode}`}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#E8EEF7] border border-[var(--color-border)] hover:border-[#55D6E8]/50 hover:bg-[#1E2E48] transition-all text-center cursor-pointer"
          >
            <span>Dossier</span>
            <span>→</span>
          </Link>

          <button
            onClick={() => toggleSaveDestination(item)}
            title={isSaved ? "Remove from bookmarks" : "Save destination"}
            className={`px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold border transition-all cursor-pointer ${
              isSaved
                ? "bg-[#FBBF24]/20 border-[#FBBF24] text-[#FBBF24]"
                : "bg-[#152236] border-[var(--color-border)] text-[#94A3B8] hover:text-[#E8EEF7]"
            }`}
          >
            {isSaved ? "★" : "☆"}
          </button>
        </div>
      </div>
    </article>
  );
}
