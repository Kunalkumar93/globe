"use client";

import React, { useState } from "react";
import type { SavedItem } from "@/types/saved";
import { useSavedStore } from "@/lib/saved-store";
import SavedItemsList from "./SavedItemsList";
import VirtualToursList from "./VirtualToursList";
import CreateTourModal from "./CreateTourModal";
import AddToTourModal from "./AddToTourModal";

export default function SavedStudioView() {
  const [activeTab, setActiveTab] = useState<"saved" | "tours">("saved");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [itemToAddToTour, setItemToAddToTour] = useState<SavedItem | null>(null);

  const { savedItems, tours, resetAllDefaults } = useSavedStore();

  const handleOpenAddToTour = (item: SavedItem) => {
    setItemToAddToTour(item);
  };

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-[#070B14] text-[#E8EEF7] py-8 px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
      {/* Hero Header */}
      <div className="mb-8 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/20 mb-3">
          <span>🔖</span>
          <span>Screen H — Personal Workspace & Itineraries</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#E8EEF7] mb-3">
          Saved Places & Virtual Tours
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
          Curate your personal collection of bookmarked nations, design custom travel routes, and launch automated 3D virtual flight tours across the world.
        </p>
      </div>

      {/* Primary Mode Tabs */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <button
          onClick={() => setActiveTab("saved")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-[var(--radius-md)] text-xs font-bold transition-all cursor-pointer ${
            activeTab === "saved"
              ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_16px_rgba(85,214,232,0.35)]"
              : "bg-[#152236] text-[#94A3B8] border border-[var(--color-border)] hover:text-[#E8EEF7] hover:bg-[#1E2E48]"
          }`}
        >
          <span>⭐</span>
          <span>Saved Bookmarks ({savedItems.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("tours")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-[var(--radius-md)] text-xs font-bold transition-all cursor-pointer ${
            activeTab === "tours"
              ? "bg-[#55D6E8] text-[#070B14] shadow-[0_0_16px_rgba(85,214,232,0.35)]"
              : "bg-[#152236] text-[#94A3B8] border border-[var(--color-border)] hover:text-[#E8EEF7] hover:bg-[#1E2E48]"
          }`}
        >
          <span>🗺️</span>
          <span>Virtual Tours ({tours.length})</span>
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="mb-12">
        {activeTab === "saved" ? (
          <SavedItemsList onAddToTour={handleOpenAddToTour} />
        ) : (
          <VirtualToursList onCreateNewTour={() => setIsCreateModalOpen(true)} />
        )}
      </div>

      {/* Local Storage Governance Banner */}
      <div className="ws-panel p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-3">
          <span className="text-xl">🔒</span>
          <div>
            <strong className="text-[#E8EEF7]">Local Device Storage:</strong> All saved bookmarks and custom tour itineraries are stored directly in your browser&apos;s local storage and belong to this device.
          </div>
        </div>

        <button
          onClick={resetAllDefaults}
          className="text-xs text-[#64748B] hover:text-[#F87171] hover:underline font-mono shrink-0 cursor-pointer self-start sm:self-auto"
        >
          Reset to Curated Defaults
        </button>
      </div>

      {/* Modals */}
      <CreateTourModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <AddToTourModal
        item={itemToAddToTour}
        isOpen={Boolean(itemToAddToTour)}
        onClose={() => setItemToAddToTour(null)}
      />
    </div>
  );
}
