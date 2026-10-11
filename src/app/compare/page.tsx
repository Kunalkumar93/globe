import React, { Suspense } from "react";
import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";
import ComparisonStudioView from "@/components/compare/ComparisonStudioView";

export const metadata: Metadata = {
  title: "Country Comparison Studio — WorldSphere",
  description:
    "Compare demographics, GDP, population, land area, and life expectancy across multiple countries side by side with official World Bank statistics.",
};

export default function ComparePage() {
  return (
    <div className="relative min-h-screen bg-[#070B14]">
      {/* Top Application Header */}
      <Suspense fallback={<div className="h-14 w-full bg-[#070B14] border-b border-[var(--color-border)]" />}>
        <AppHeader />
      </Suspense>

      {/* Main Studio Viewport */}
      <main>
        <Suspense
          fallback={
            <div className="w-full min-h-screen flex flex-col items-center justify-center p-8 bg-[#070B14]">
              <div className="w-12 h-12 rounded-full border-2 border-[var(--color-border)] border-t-[#55D6E8] animate-spin mb-4 shadow-[0_0_24px_rgba(85,214,232,0.4)]" />
              <span className="text-xs font-mono tracking-widest text-[#94A3B8] uppercase">
                Loading Comparison Studio...
              </span>
            </div>
          }
        >
          <ComparisonStudioView />
        </Suspense>
      </main>
    </div>
  );
}
