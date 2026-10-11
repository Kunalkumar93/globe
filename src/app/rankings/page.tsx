import React, { Suspense } from "react";
import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";
import RankingsView from "@/components/rankings/RankingsView";

export const metadata: Metadata = {
  title: "Global Sovereign Rankings | WorldSphere",
  description:
    "Authoritative global rankings covering population, land area, nominal GDP per capita, and population density sourced from the United Nations and World Bank.",
};

export default function RankingsPage() {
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
        <RankingsView />
      </main>
    </div>
  );
}
