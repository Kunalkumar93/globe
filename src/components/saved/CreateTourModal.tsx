"use client";

import React, { useState } from "react";
import type { TourStop } from "@/types/saved";
import { useSavedStore } from "@/lib/saved-store";
import { getAllCountrySummaries, getCountryByCode } from "@/lib/country-registry";

interface CreateTourModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function createStopId(code: string): string {
  return `stop-${code}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function CreateTourModal({ isOpen, onClose }: CreateTourModalProps) {
  const { createCustomTour, addStop } = useSavedStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedStops, setSelectedStops] = useState<TourStop[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const allCountries = getAllCountrySummaries();

  if (!isOpen) return null;

  const filteredCountries = searchQuery.trim()
    ? allCountries
        .filter(
          (c) =>
            c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.code.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const handleAddCountryStop = (country: (typeof allCountries)[0]) => {
    const record = getCountryByCode(country.code);
    const newStop: TourStop = {
      id: createStopId(country.code),
      itemId: `country:${country.code}`,
      title: country.name,
      countryCode: country.code,
      flagEmoji: country.flagEmoji || "🌐",
      coordinates: record?.coordinates || { lat: 0, lon: 0 },
      notes: country.region || "Sovereign Nation",
    };

    setSelectedStops((prev) => [...prev, newStop]);
    setSearchQuery("");
  };

  const handleRemoveStop = (index: number) => {
    setSelectedStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tour = createCustomTour(title, description);

    // Add selected stops
    for (const stop of selectedStops) {
      addStop(tour.id, stop);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="ws-panel w-full max-w-lg p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--color-border)]/60">
          <h3 className="text-base font-bold text-[#E8EEF7] flex items-center gap-2">
            <span>🗺️</span>
            <span>Create Custom Tour Itinerary</span>
          </h3>
          <button
            onClick={onClose}
            className="text-[#94A3B8] hover:text-[#E8EEF7] p-1 text-sm font-bold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-y-auto pr-1 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-mono text-[#94A3B8] uppercase mb-1">
              Tour Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Silk Road Odyssey, Mediterranean Coastline"
              className="w-full px-3 py-2 rounded-[var(--radius-md)] bg-[#070B14] border border-[var(--color-border)] text-sm text-[#E8EEF7] focus:outline-none focus:border-[#55D6E8]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-mono text-[#94A3B8] uppercase mb-1">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief overview of this expedition..."
              className="w-full px-3 py-2 rounded-[var(--radius-md)] bg-[#070B14] border border-[var(--color-border)] text-xs text-[#E8EEF7] focus:outline-none focus:border-[#55D6E8] resize-none"
            />
          </div>

          {/* Add Stops from Country Registry */}
          <div>
            <label className="block text-xs font-mono text-[#94A3B8] uppercase mb-1">
              Add Stops to Itinerary ({selectedStops.length} stops added)
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search countries to add stops..."
              className="w-full px-3 py-2 rounded-[var(--radius-md)] bg-[#070B14] border border-[var(--color-border)] text-xs text-[#E8EEF7] focus:outline-none focus:border-[#55D6E8]"
            />

            {/* Country Suggestions */}
            {filteredCountries.length > 0 && (
              <div className="mt-1 p-1 bg-[#101B2C] border border-[var(--color-border)] rounded-[var(--radius-md)] shadow-lg max-h-36 overflow-y-auto space-y-1">
                {filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleAddCountryStop(c)}
                    className="w-full flex items-center justify-between p-2 rounded hover:bg-[#152236] text-xs text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span>{c.flagEmoji || "🌐"}</span>
                      <span className="font-semibold text-[#E8EEF7]">{c.name}</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#55D6E8]">+ Add Stop</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Added Stops Preview */}
          {selectedStops.length > 0 && (
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {selectedStops.map((stop, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded bg-[#070B14] border border-[var(--color-border)] text-xs"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="text-[#55D6E8] font-mono font-bold">{idx + 1}.</span>
                    <span>{stop.flagEmoji}</span>
                    <span className="text-[#E8EEF7] font-semibold truncate">{stop.title}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveStop(idx)}
                    className="text-[#F87171] hover:underline text-xs cursor-pointer ml-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Form Submit Footer */}
          <div className="pt-4 border-t border-[var(--color-border)]/60 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-all cursor-pointer shadow-md"
            >
              Save Itinerary
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
