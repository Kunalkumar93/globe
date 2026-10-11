"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { VirtualTour } from "@/types/saved";
import { useSavedStore } from "@/lib/saved-store";

interface VirtualToursListProps {
  onCreateNewTour: () => void;
}

export default function VirtualToursList({ onCreateNewTour }: VirtualToursListProps) {
  const router = useRouter();
  const { tours, deleteTour, startTour, removeStop, reorderStops } = useSavedStore();
  const [editingTourId, setEditingTourId] = useState<string | null>(null);

  const handleLaunchTour = (tour: VirtualTour) => {
    startTour(tour);
    router.push("/");
  };

  const handleMoveStop = (tour: VirtualTour, stopIndex: number, direction: "up" | "down") => {
    const stops = [...tour.stops];
    const targetIndex = direction === "up" ? stopIndex - 1 : stopIndex + 1;
    if (targetIndex < 0 || targetIndex >= stops.length) return;

    // Swap
    const temp = stops[stopIndex];
    stops[stopIndex] = stops[targetIndex];
    stops[targetIndex] = temp;

    reorderStops(
      tour.id,
      stops.map((s) => s.id)
    );
  };

  return (
    <div className="w-full">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[var(--color-border)]/60">
        <div>
          <h3 className="text-base font-bold text-[#E8EEF7]">
            Virtual Tour Itineraries
          </h3>
          <p className="text-xs text-[#94A3B8]">
            Curated and customized expeditions with cinematic 3D globe camera navigation.
          </p>
        </div>

        <button
          onClick={onCreateNewTour}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-all shadow-md cursor-pointer self-start sm:self-auto"
        >
          <span>+</span>
          <span>Create Custom Tour</span>
        </button>
      </div>

      {/* Grid of Tours */}
      <div className="space-y-6">
        {tours.map((tour) => {
          const isEditing = editingTourId === tour.id;

          return (
            <div
              key={tour.id}
              className="ws-panel p-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] hover:border-[#55D6E8]/40 transition-all flex flex-col lg:flex-row gap-6 shadow-lg"
            >
              {/* Media Thumbnail */}
              {tour.coverImageUrl && (
                <div className="w-full lg:w-48 h-36 lg:h-auto rounded-[var(--radius-md)] overflow-hidden bg-[#070B14] shrink-0 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={tour.coverImageUrl}
                    alt={tour.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono bg-[#070B14]/80 text-[#55D6E8] border border-[var(--color-border)]">
                    {tour.stops.length} Stops
                  </span>
                </div>
              )}

              {/* Main Content Info */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-lg font-bold text-[#E8EEF7]">
                          {tour.title}
                        </h4>
                        {tour.isCustom && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/30">
                            Custom Itinerary
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#94A3B8] leading-relaxed mt-1">
                        {tour.description}
                      </p>
                    </div>

                    {tour.isCustom && (
                      <button
                        onClick={() => deleteTour(tour.id)}
                        title="Delete custom tour"
                        className="text-[#64748B] hover:text-[#F87171] p-1 text-xs cursor-pointer"
                      >
                        🗑
                      </button>
                    )}
                  </div>

                  {/* Stops Timeline / Chips */}
                  <div className="mt-4">
                    <div className="text-[11px] font-mono text-[#64748B] uppercase mb-2">
                      Tour Itinerary ({tour.stops.length} Stops)
                    </div>

                    <div className="space-y-2">
                      {tour.stops.map((stop, sIdx) => (
                        <div
                          key={stop.id || sIdx}
                          className="flex items-center justify-between p-2 rounded bg-[#070B14]/70 border border-[var(--color-border)]/60 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-[#152236] text-[#55D6E8] flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                              {sIdx + 1}
                            </span>
                            <span className="text-base">{stop.flagEmoji}</span>
                            <span className="font-semibold text-[#E8EEF7] truncate">
                              {stop.title}
                            </span>
                            {stop.notes && (
                              <span className="text-[#64748B] text-[11px] truncate hidden sm:inline">
                                • {stop.notes}
                              </span>
                            )}
                          </div>

                          {/* Reorder and Delete controls when editing */}
                          {isEditing && (
                            <div className="flex items-center gap-1 shrink-0 ml-2">
                              <button
                                disabled={sIdx === 0}
                                onClick={() => handleMoveStop(tour, sIdx, "up")}
                                className="px-1.5 py-0.5 rounded bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7] disabled:opacity-30 cursor-pointer"
                              >
                                ↑
                              </button>
                              <button
                                disabled={sIdx === tour.stops.length - 1}
                                onClick={() => handleMoveStop(tour, sIdx, "down")}
                                className="px-1.5 py-0.5 rounded bg-[#152236] text-[#94A3B8] hover:text-[#E8EEF7] disabled:opacity-30 cursor-pointer"
                              >
                                ↓
                              </button>
                              <button
                                onClick={() => removeStop(tour.id, stop.id)}
                                className="px-1.5 py-0.5 rounded bg-[#152236] text-[#F87171] hover:bg-[#F87171] hover:text-white cursor-pointer ml-1"
                              >
                                ✕
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-4 mt-4 border-t border-[var(--color-border)]/50 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setEditingTourId(isEditing ? null : tour.id)}
                    className="text-xs text-[#94A3B8] hover:text-[#E8EEF7] font-mono cursor-pointer"
                  >
                    {isEditing ? "Done Organizing" : "Organize Stops"}
                  </button>

                  <button
                    onClick={() => handleLaunchTour(tour)}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-all shadow-[0_0_16px_rgba(85,214,232,0.3)] cursor-pointer"
                  >
                    <span>▶</span>
                    <span>Launch 3D Virtual Tour</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
