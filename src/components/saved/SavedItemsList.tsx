"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SavedItem, SavedItemType } from "@/types/saved";
import { useSavedStore } from "@/lib/saved-store";
import { useExploreStore } from "@/lib/explore-store";

interface SavedItemsListProps {
  onAddToTour: (item: SavedItem) => void;
}

export default function SavedItemsList({ onAddToTour }: SavedItemsListProps) {
  const router = useRouter();
  const { savedItems, removeItem } = useSavedStore();
  const selectCountry = useExploreStore((s) => s.selectCountry);
  const [filterType, setFilterType] = useState<SavedItemType | "all">("all");

  const filteredItems = savedItems.filter((item) => {
    if (filterType === "all") return true;
    return item.type === filterType;
  });

  const handleExploreOnGlobe = (code: string) => {
    selectCountry(code);
    router.push("/");
  };

  const countriesCount = savedItems.filter((i) => i.type === "country").length;
  const destinationsCount = savedItems.filter((i) => i.type === "destination").length;

  return (
    <div className="w-full">
      {/* Sub-Tabs Filter */}
      <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)]/60">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filterType === "all"
                ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_12px_rgba(85,214,232,0.3)]"
                : "bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7]"
            }`}
          >
            All Bookmarks ({savedItems.length})
          </button>
          <button
            onClick={() => setFilterType("country")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filterType === "country"
                ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_12px_rgba(85,214,232,0.3)]"
                : "bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7]"
            }`}
          >
            Countries ({countriesCount})
          </button>
          <button
            onClick={() => setFilterType("destination")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filterType === "destination"
                ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_12px_rgba(85,214,232,0.3)]"
                : "bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7]"
            }`}
          >
            Destinations ({destinationsCount})
          </button>
        </div>

        <span className="text-[11px] font-mono text-[#64748B]">
          {filteredItems.length} items
        </span>
      </div>

      {/* Grid of Saved Items */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="ws-panel p-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] hover:border-[#55D6E8]/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl leading-none">{item.flagEmoji}</span>
                    <div>
                      <h4 className="text-sm font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-[#94A3B8] font-mono mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    title="Remove from bookmarks"
                    className="text-[#64748B] hover:text-[#F87171] p-1 transition-colors text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[var(--color-border)]/50 flex items-center justify-between gap-1.5 mt-3">
                <button
                  onClick={() => handleExploreOnGlobe(item.code)}
                  title="View on 3D Globe"
                  className="flex-1 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/30 hover:bg-[#55D6E8] hover:text-[#070B14] transition-all text-center cursor-pointer"
                >
                  🌐 Globe
                </button>

                <Link
                  href={`/country/${item.code}`}
                  className="flex-1 px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#E8EEF7] border border-[var(--color-border)] hover:bg-[#1E2E48] transition-all text-center"
                >
                  Dossier
                </Link>

                <button
                  onClick={() => onAddToTour(item)}
                  title="Add to a custom tour itinerary"
                  className="px-2.5 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#A5C0E0] border border-[var(--color-border)] hover:border-[#55D6E8]/40 hover:text-[#E8EEF7] transition-all cursor-pointer"
                >
                  + Tour
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="ws-panel p-12 text-center rounded-[var(--radius-lg)] border border-[var(--color-border)] max-w-md mx-auto">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#152236] border border-[var(--color-border)] flex items-center justify-center text-2xl mb-4">
            🔖
          </div>
          <h3 className="text-lg font-bold text-[#E8EEF7] mb-2">No Bookmarks Saved</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed mb-6">
            You haven&apos;t saved any countries or destinations yet. Click the bookmark icon ⭐ on any country profile or discovery card to save them here.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-colors"
            >
              Explore Globe
            </Link>
            <Link
              href="/discover"
              className="px-4 py-2 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#E8EEF7] border border-[var(--color-border)] hover:bg-[#1E2E48] transition-colors"
            >
              Discover Places
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
