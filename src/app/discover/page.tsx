import React, { Suspense } from "react";
import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";
import DiscoveryView from "@/components/discover/DiscoveryView";

export const metadata: Metadata = {
  title: "Culture & Destination Discovery | WorldSphere",
  description:
    "Explore iconic landmarks, natural wonders, historic capitals, cuisines, and living cultural traditions across every continent with authentic archival photography.",
};

export default function DiscoverPage() {
  return (
    <div className="relative min-h-screen bg-[#070B14] flex flex-col">
      <Suspense
        fallback={
          <div className="h-14 w-full bg-[#070B14] border-b border-[var(--color-border)]" />
        }
      >
        <AppHeader />
      </Suspense>

      <main className="flex-1 mt-14 overflow-y-auto">
        <DiscoveryView />
      </main>
    </div>
  );
}
