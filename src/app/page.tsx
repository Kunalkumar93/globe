"use client";

import React, { Suspense } from "react";
import AppHeader from "@/components/layout/AppHeader";
import GlobeCanvas from "@/components/globe/GlobeCanvas";
import HomeHeroOverlay from "@/components/home/HomeHeroOverlay";
import PlaceInformationPanel from "@/components/panel/PlaceInformationPanel";
import VirtualTourPlayerModal from "@/components/saved/VirtualTourPlayerModal";
import { useExploreStore } from "@/lib/explore-store";

export default function HomePage() {
  const { isPanelOpen, currentProfile, isLoadingProfile, closePanel } =
    useExploreStore();

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070B14] flex flex-col">
      {/* Top Application Header */}
      <Suspense fallback={<div className="h-14 w-full bg-[#070B14] border-b border-[var(--color-border)]" />}>
        <AppHeader />
      </Suspense>

      {/* Main Exploration Workspace (Split Screen on Selection) */}
      <main className="relative w-full h-[calc(100vh-3.5rem)] mt-14 flex overflow-hidden">
        {/* Left Section — Interactive 3D Globe */}
        <section
          aria-label="Interactive 3D Globe"
          className={`relative h-full transition-all duration-500 ease-out ${
            isPanelOpen
              ? "w-full lg:w-1/2 xl:w-[52%] 2xl:w-[56%]"
              : "w-full"
          }`}
        >
          {/* Globe Canvas (stays permanently mounted and active) */}
          <GlobeCanvas />

          {/* Home Hero & Feature Overlays (visible when panel is closed) */}
          {!isPanelOpen && <HomeHeroOverlay />}
        </section>

        {/* Right Section — Adjacent Place Information Panel */}
        {isPanelOpen && (
          <aside
            aria-label="Country Information Panel"
            className="w-full lg:w-1/2 xl:w-[48%] 2xl:w-[44%] h-full shrink-0 z-30 transition-all duration-300 ease-out flex flex-col bg-[#070B14] absolute lg:relative inset-0 lg:inset-auto"
          >
            {currentProfile ? (
              <PlaceInformationPanel
                key={currentProfile.record.code}
                profile={currentProfile}
                onClose={closePanel}
              />
            ) : isLoadingProfile ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#070B14]">
                <div className="w-12 h-12 rounded-full border-2 border-[var(--color-border)] border-t-[#55D6E8] animate-spin mb-4 shadow-[0_0_24px_rgba(85,214,232,0.4)]" />
                <span className="text-xs font-mono tracking-widest text-[#94A3B8] uppercase">
                  Loading Country Intelligence...
                </span>
              </div>
            ) : null}
          </aside>
        )}

        {/* 3D Virtual Tour Flight Player HUD */}
        <VirtualTourPlayerModal />
      </main>
    </div>
  );
}
