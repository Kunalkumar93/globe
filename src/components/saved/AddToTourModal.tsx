"use client";

import React from "react";
import type { SavedItem, TourStop } from "@/types/saved";
import { useSavedStore } from "@/lib/saved-store";

interface AddToTourModalProps {
  item: SavedItem | null;
  isOpen: boolean;
  onClose: () => void;
}

function createStopId(code: string): string {
  return `stop-${code}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function AddToTourModal({ item, isOpen, onClose }: AddToTourModalProps) {
  const { tours, addStop } = useSavedStore();

  if (!isOpen || !item) return null;

  const handleSelectTour = (tourId: string) => {
    const stop: TourStop = {
      id: createStopId(item.code),
      itemId: item.id,
      title: item.title,
      countryCode: item.code,
      flagEmoji: item.flagEmoji,
      coordinates: item.coordinates || { lat: 0, lon: 0 },
      notes: item.subtitle,
      imageUrl: item.imageUrl,
    };

    addStop(tourId, stop);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="ws-panel w-full max-w-md p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-2xl">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--color-border)]/60">
          <h3 className="text-sm font-bold text-[#E8EEF7] flex items-center gap-2">
            <span>➕</span>
            <span>Add to Tour Itinerary</span>
          </h3>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-[#E8EEF7] p-1 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-3 rounded bg-[#070B14] border border-[var(--color-border)] flex items-center gap-3 mb-4">
          <span className="text-2xl">{item.flagEmoji}</span>
          <div>
            <div className="text-xs font-bold text-[#E8EEF7]">{item.title}</div>
            <div className="text-[10px] text-[#94A3B8] font-mono">{item.subtitle}</div>
          </div>
        </div>

        <div className="text-xs font-mono text-[#94A3B8] uppercase mb-2">
          Select Tour Destination
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto mb-4 pr-1">
          {tours.map((tour) => (
            <button
              key={tour.id}
              onClick={() => handleSelectTour(tour.id)}
              className="w-full flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[#152236] hover:bg-[#1E2E48] hover:border-[#55D6E8]/40 border border-[var(--color-border)] text-xs text-left cursor-pointer transition-all"
            >
              <div>
                <div className="font-bold text-[#E8EEF7]">{tour.title}</div>
                <div className="text-[10px] text-[#94A3B8]">
                  {tour.stops.length} current stops
                </div>
              </div>
              <span className="text-[#55D6E8] text-xs font-bold">+ Add</span>
            </button>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
