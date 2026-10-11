"use client";

import React from "react";
import AppHeader from "@/components/layout/AppHeader";
import GlobeCanvas from "@/components/globe/GlobeCanvas";
import DiscoveryStrip from "@/components/home/DiscoveryStrip";

export default function HomePage() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070B14]">
      {/* Top Application Header & Search */}
      <AppHeader />

      {/* Main 3D Globe Viewport */}
      <main className="w-full h-full pt-14">
        <GlobeCanvas />
      </main>

      {/* Bottom Quick Discovery Strip */}
      <DiscoveryStrip />
    </div>
  );
}
