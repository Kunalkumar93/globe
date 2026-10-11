"use client";

import React from "react";
import Link from "next/link";
import { useSavedStore } from "@/lib/saved-store";

export default function VirtualTourPlayerModal() {
  const {
    activeTour,
    activeStopIndex,
    isTourActive,
    nextTourStop,
    prevTourStop,
    jumpToStop,
    endTour,
  } = useSavedStore();

  if (!isTourActive || !activeTour || !activeTour.stops[activeStopIndex]) {
    return null;
  }

  const currentStop = activeTour.stops[activeStopIndex];
  const totalStops = activeTour.stops.length;
  const isFirst = activeStopIndex === 0;
  const isLast = activeStopIndex === totalStops - 1;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl animate-fadeIn">
      <div className="ws-panel p-5 rounded-[var(--radius-lg)] border border-[#55D6E8]/60 shadow-[0_8px_32px_rgba(0,0,0,0.8),0_0_24px_rgba(85,214,232,0.25)] backdrop-blur-xl">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--color-border)]/60 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#55D6E8] animate-ping" />
            <span className="font-mono text-[#55D6E8] font-bold">
              Virtual Tour in Progress
            </span>
            <span className="text-[#64748B]">•</span>
            <span className="text-[#94A3B8] font-medium truncate max-w-[200px]">
              {activeTour.title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#E8EEF7] font-bold">
              Stop {activeStopIndex + 1} / {totalStops}
            </span>
            <button
              onClick={endTour}
              title="Exit virtual tour"
              className="text-[#94A3B8] hover:text-[#E8EEF7] p-1 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Current Stop Hero Info */}
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-[var(--radius-md)] bg-[#070B14] border border-[var(--color-border)] flex items-center justify-center text-3xl shrink-0 shadow-inner">
            {currentStop.flagEmoji}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#E8EEF7] truncate">
                {currentStop.title}
              </h3>
              <span className="text-xs font-mono text-[#55D6E8]">
                [{currentStop.countryCode}]
              </span>
            </div>
            {currentStop.notes && (
              <p className="text-xs text-[#94A3B8] leading-relaxed mt-1 line-clamp-2">
                {currentStop.notes}
              </p>
            )}
          </div>
        </div>

        {/* Stop Progress Timeline Carousel */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 no-scrollbar">
          {activeTour.stops.map((stop, idx) => {
            const isCurrent = idx === activeStopIndex;
            const isPassed = idx < activeStopIndex;

            return (
              <button
                key={stop.id || idx}
                onClick={() => jumpToStop(idx)}
                className={`flex-1 min-w-[32px] h-2 rounded-full transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-[#55D6E8] shadow-[0_0_8px_#55D6E8]"
                    : isPassed
                    ? "bg-[#0284C7]"
                    : "bg-[#152236] hover:bg-[#1E2E48]"
                }`}
                title={`Stop ${idx + 1}: ${stop.title}`}
              />
            );
          })}
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            disabled={isFirst}
            onClick={prevTourStop}
            className="flex-1 py-2 px-3 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#E8EEF7] border border-[var(--color-border)] hover:bg-[#1E2E48] disabled:opacity-40 transition-all cursor-pointer"
          >
            ← Previous Stop
          </button>

          <Link
            href={`/country/${currentStop.countryCode}`}
            className="py-2 px-4 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#A5C0E0] border border-[var(--color-border)] hover:text-[#E8EEF7] hover:border-[#55D6E8]/40 transition-all text-center whitespace-nowrap"
          >
            Dossier
          </Link>

          <button
            onClick={isLast ? endTour : nextTourStop}
            className="flex-1 py-2 px-3 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-all shadow-md cursor-pointer"
          >
            {isLast ? "Finish Tour ✓" : "Next Stop →"}
          </button>
        </div>
      </div>
    </div>
  );
}
