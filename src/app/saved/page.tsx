import React, { Suspense } from "react";
import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";
import SavedStudioView from "@/components/saved/SavedStudioView";

export const metadata: Metadata = {
  title: "Saved Places & Virtual Tours | WorldSphere",
  description:
    "Curate your personal collection of bookmarked nations, design custom travel routes, and launch automated 3D virtual flight tours across the world.",
};

export default function SavedPage() {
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
        <SavedStudioView />
      </main>
    </div>
  );
}
