"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { searchCountries, getAllCountrySummaries } from "@/lib/country-registry";

interface CountrySelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (countryCode: string) => void;
  excludeCodes?: string[];
  title?: string;
}

export default function CountrySelectorModal({
  isOpen,
  onClose,
  onSelect,
  excludeCodes = [],
  title = "Select Country to Compare",
}: CountrySelectorModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = useCallback(() => {
    setQuery("");
    onClose();
  }, [onClose]);

  const handleSelect = (code: string) => {
    setQuery("");
    onSelect(code);
  };

  const popular = useMemo(() => {
    const list = ["USA", "JPN", "DEU", "IND", "GBR", "FRA", "BRA", "CAN", "AUS", "ZAF"];
    const all = getAllCountrySummaries();
    return all.filter((c) => list.includes(c.code) && !excludeCodes.includes(c.code));
  }, [excludeCodes]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchCountries(query, 12).filter((c) => !excludeCodes.includes(c.code));
  }, [query, excludeCodes]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070B14]/80 backdrop-blur-md animate-fadeIn">
      <div className="ws-panel w-full max-w-lg rounded-[var(--radius-xl)] bg-[#101B2C] border border-[var(--color-border)] shadow-[0_16px_48px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#E8EEF7]">{title}</h2>
            <p className="text-xs text-[#94A3B8]">Choose from 250 sovereign countries and territories</p>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236] transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[var(--color-border)] bg-[#070B14]/50">
          <div className="relative flex items-center">
            <svg
              className="absolute left-3.5 w-4 h-4 text-[#94A3B8] pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by country name, capital, or code..."
              className="w-full pl-10 pr-8 py-2.5 bg-[#152236] text-xs sm:text-sm text-[#E8EEF7] placeholder-[#94A3B8] border border-[var(--color-border)] rounded-[var(--radius-md)] focus:outline-none focus:border-[#55D6E8] focus:shadow-[0_0_12px_rgba(85,214,232,0.25)] transition-all"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 text-xs text-[#94A3B8] hover:text-[#E8EEF7]"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {query.trim().length > 0 ? (
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-2 px-1">
                Search Results ({searchResults.length})
              </div>
              {searchResults.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#94A3B8]">
                  No matching countries found for &quot;{query}&quot;.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => handleSelect(c.code)}
                      className="w-full p-2.5 rounded-[var(--radius-md)] bg-[#152236]/50 hover:bg-[#152236] border border-transparent hover:border-[#55D6E8]/40 flex items-center justify-between transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl leading-none">{c.flagEmoji || "🌐"}</span>
                        <div>
                          <div className="text-xs sm:text-sm font-semibold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
                            {c.name}
                          </div>
                          <div className="text-[10px] text-[#94A3B8]">
                            {c.region} {c.capital ? `• Capital: ${c.capital}` : ""}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#070B14] text-[#55D6E8] border border-[#55D6E8]/30">
                        {c.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-2 px-1">
                Suggested Countries
              </div>
              <div className="grid grid-cols-2 gap-2">
                {popular.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleSelect(c.code)}
                    className="p-3 rounded-[var(--radius-md)] bg-[#152236]/60 hover:bg-[#152236] border border-[var(--color-border)] hover:border-[#55D6E8]/40 flex items-center gap-3 transition-all text-left group"
                  >
                    <span className="text-2xl leading-none">{c.flagEmoji || "🌐"}</span>
                    <div className="overflow-hidden">
                      <div className="text-xs font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors truncate">
                        {c.name}
                      </div>
                      <div className="text-[10px] text-[#94A3B8] font-mono">
                        {c.code}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
