"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { searchCountries } from "@/lib/country-registry";
import { HOMEPAGE_FEATURED_DESTINATIONS } from "@/lib/curated-places";
import { useExploreStore } from "@/lib/explore-store";

export default function HomeHeroOverlay() {
  const { selectCountry } = useExploreStore();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchCountries(query, 6);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectResult = (code: string) => {
    setIsOpen(false);
    setQuery("");
    selectCountry(code);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelectResult(results[selectedIndex].code);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const featureCards = [
    {
      title: "Explore Countries",
      desc: "Learn about every country in the world",
      icon: (
        <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[#55D6E8]/15 border border-[#55D6E8]/30 flex items-center justify-center text-[#55D6E8] text-sm">
          🏛️
        </div>
      ),
      action: () => selectCountry("JPN"),
    },
    {
      title: "Compare",
      desc: "Compare people, economies and more",
      icon: (
        <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[#4ADE80]/15 border border-[#4ADE80]/30 flex items-center justify-center text-[#4ADE80] text-sm">
          ⚖️
        </div>
      ),
      href: "/compare",
    },
    {
      title: "Interactive Maps",
      desc: "Visualize the world with data layers",
      icon: (
        <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8] text-sm">
          🛡️
        </div>
      ),
      action: () => selectCountry("BRA"),
    },
    {
      title: "Take Quizzes",
      desc: "Test and grow your geography knowledge",
      icon: (
        <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[#A855F7]/15 border border-[#A855F7]/30 flex items-center justify-center text-[#A855F7] text-sm">
          🧠
        </div>
      ),
      href: "/learn",
    },
    {
      title: "Plan Your Next Trip",
      desc: "Discover amazing destinations",
      icon: (
        <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[#EC4899]/15 border border-[#EC4899]/30 flex items-center justify-center text-[#EC4899] text-sm">
          🧭
        </div>
      ),
      action: () => selectCountry("ISL"),
    },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden scrollbar-none">
      {/* Top Floating Search Bar */}
      <div className="w-full flex justify-center pt-2 sm:pt-4">
        <div
          ref={searchRef}
          className="relative w-full max-w-md sm:max-w-lg pointer-events-auto"
        >
          <div className="relative flex items-center">
            <svg
              className="absolute left-4 w-4 h-4 text-[#94A3B8] pointer-events-none"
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
              type="text"
              placeholder="Search for a country, city or destination..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(e.target.value.trim().length > 0);
                setSelectedIndex(0);
              }}
              onFocus={() => {
                if (results.length > 0) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              className="w-full pl-11 pr-9 py-2.5 bg-[#101B2C]/85 backdrop-blur-md text-xs sm:text-sm text-[#E8EEF7] placeholder-[#94A3B8] border border-[var(--color-border)] rounded-full focus:outline-none focus:border-[#55D6E8] focus:shadow-[0_0_20px_rgba(85,214,232,0.3)] transition-all"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3.5 text-xs text-[#94A3B8] hover:text-[#E8EEF7]"
              >
                ✕
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#101B2C]/95 border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[0_8px_32px_rgba(0,0,0,0.8)] backdrop-blur-md overflow-hidden z-50">
              <ul className="py-1">
                {results.map((c, idx) => (
                  <li
                    key={c.code}
                    onClick={() => handleSelectResult(c.code)}
                    className={`px-4 py-2.5 flex items-center justify-between cursor-pointer transition-colors ${
                      idx === selectedIndex
                        ? "bg-[#152236] text-[#55D6E8]"
                        : "text-[#E8EEF7] hover:bg-[#152236]/70"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl leading-none">{c.flagEmoji || "🌐"}</span>
                      <div>
                        <div className="text-xs sm:text-sm font-semibold">{c.name}</div>
                        {c.capital && (
                          <div className="text-[10px] text-[#94A3B8]">
                            Capital: {c.capital}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#070B14]/80 text-[#55D6E8] border border-[#55D6E8]/30">
                      {c.code}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Middle Row: Left Hero Heading & Right Quick Stats */}
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-auto py-6">
        {/* Left Hero Statement */}
        <div className="md:col-span-5 lg:col-span-4 space-y-4 pointer-events-auto">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#E8EEF7] leading-[1.1] tracking-tight">
            Explore <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#55D6E8] via-[#7AE4F2] to-[#38BDF8]">
              Our Amazing
            </span> <br />
            World
          </h1>

          <p className="text-xs sm:text-sm text-[#94A3B8] max-w-sm leading-relaxed">
            Discover countries, cultures, landmarks and the stories that make our planet unique.
          </p>

          <button
            onClick={() => selectCountry("JPN")}
            className="ws-btn-primary px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-full shadow-[0_0_24px_rgba(85,214,232,0.4)] hover:shadow-[0_0_32px_rgba(85,214,232,0.6)] flex items-center gap-2 transition-all hover:scale-105"
          >
            <span>Start Exploring</span>
            <span>→</span>
          </button>
        </div>

        {/* Center spacing for 3D Globe prominence */}
        <div className="hidden md:block md:col-span-4 lg:col-span-5" />

        {/* Right Floating Quick Stats Card */}
        <div className="hidden sm:block md:col-span-3 lg:col-span-3 pointer-events-auto justify-self-end w-full max-w-[210px]">
          <div className="ws-card p-4 rounded-[var(--radius-xl)] bg-[#101B2C]/85 backdrop-blur-md border border-[var(--color-border)] shadow-[0_8px_32px_rgba(0,0,0,0.6)] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E8EEF7] font-mono border-b border-[var(--color-border)] pb-1.5">
              Quick Stats
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="text-base text-[#55D6E8]">🌐</span>
                <div>
                  <div className="font-bold text-[#E8EEF7] leading-none">195</div>
                  <div className="text-[10px] text-[#94A3B8] font-mono">Countries</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-base text-[#38BDF8]">🌍</span>
                <div>
                  <div className="font-bold text-[#E8EEF7] leading-none">7</div>
                  <div className="text-[10px] text-[#94A3B8] font-mono">Continents</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-base text-[#4ADE80]">👥</span>
                <div>
                  <div className="font-bold text-[#E8EEF7] leading-none">8.1B</div>
                  <div className="text-[10px] text-[#94A3B8] font-mono">People</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-base text-[#55D6E8]">💧</span>
                <div>
                  <div className="font-bold text-[#E8EEF7] leading-none">71%</div>
                  <div className="text-[10px] text-[#94A3B8] font-mono">Ocean coverage</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Exploration Tools & Featured Destinations */}
      <div className="w-full space-y-4 pt-4 pointer-events-auto">
        {/* Row of 5 Feature Shortcut Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {featureCards.map((card) => {
            const content = (
              <div className="ws-card p-3 rounded-[var(--radius-lg)] bg-[#101B2C]/85 backdrop-blur-md border border-[var(--color-border)] hover:border-[#55D6E8]/40 hover:bg-[#152236]/90 transition-all flex flex-col justify-between h-full group cursor-pointer shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
                <div className="flex items-start justify-between">
                  {card.icon}
                  <span className="text-xs text-[#94A3B8] group-hover:text-[#55D6E8] group-hover:translate-x-0.5 transition-all">
                    →
                  </span>
                </div>
                <div className="mt-2.5">
                  <div className="text-xs font-bold text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors leading-snug">
                    {card.title}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] leading-tight line-clamp-2 mt-0.5">
                    {card.desc}
                  </div>
                </div>
              </div>
            );

            if (card.href) {
              return (
                <Link key={card.title} href={card.href} className="block">
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={card.title}
                onClick={card.action}
                className="text-left w-full h-full focus:outline-none"
              >
                {content}
              </button>
            );
          })}
        </div>

        {/* Featured Destinations Row */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-bold text-[#E8EEF7] tracking-tight">
              Featured Destinations
            </h3>
            <button
              onClick={() => selectCountry("JPN")}
              className="text-[11px] font-mono text-[#55D6E8] hover:underline"
            >
              View All →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {HOMEPAGE_FEATURED_DESTINATIONS.map((dest) => (
              <div
                key={dest.id}
                onClick={() => selectCountry(dest.countryCode)}
                className="group relative h-20 sm:h-24 rounded-[var(--radius-lg)] overflow-hidden border border-[var(--color-border)] hover:border-[#55D6E8]/60 cursor-pointer shadow-[0_4px_16px_rgba(0,0,0,0.5)] transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={dest.imageUrl}
                  alt={dest.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/30 to-transparent" />
                <div className="absolute bottom-2 left-2.5 right-2.5">
                  <div className="text-xs font-bold text-[#E8EEF7] leading-tight group-hover:text-[#55D6E8] transition-colors truncate">
                    {dest.title}
                  </div>
                  <div className="text-[10px] text-[#94A3B8] font-mono leading-none mt-0.5">
                    {dest.subtitle}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
