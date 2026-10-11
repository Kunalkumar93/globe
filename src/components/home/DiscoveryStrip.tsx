"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAllCountries } from "@/lib/country-registry";

export default function DiscoveryStrip() {
  const router = useRouter();

  // Featured countries with visual flair
  const featured = [
    { code: "JPN", name: "Japan", flag: "🇯🇵", highlight: "East Asia" },
    { code: "ISL", name: "Iceland", flag: "🇮🇸", highlight: "Nordic" },
    { code: "BRA", name: "Brazil", flag: "🇧🇷", highlight: "South America" },
    { code: "KEN", name: "Kenya", flag: "🇰🇪", highlight: "East Africa" },
    { code: "IND", name: "India", flag: "🇮🇳", highlight: "South Asia" },
    { code: "NOR", name: "Norway", flag: "🇳🇴", highlight: "Scandinavia" },
  ];

  const handleRandomCountry = () => {
    const all = getAllCountries();
    if (all.length > 0) {
      const random = all[Math.floor(Math.random() * all.length)];
      router.push(`/country/${random.code.toLowerCase()}`);
    }
  };

  return (
    <div className="absolute left-4 md:left-8 right-4 md:right-8 bottom-4 z-30 flex flex-col md:flex-row items-center justify-between gap-3 pointer-events-none">
      {/* Featured Countries Strip */}
      <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 pointer-events-auto scrollbar-none">
        <span className="hidden sm:inline-block text-xs font-mono uppercase tracking-wider text-[#94A3B8] mr-1">
          Featured:
        </span>
        {featured.map((c) => (
          <Link
            key={c.code}
            href={`/country/${c.code.toLowerCase()}`}
            className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-md)] bg-[#101B2C]/80 hover:bg-[#152236] border border-[var(--color-border)] hover:border-[#55D6E8]/40 backdrop-blur-md transition-all shadow-[0_2px_8px_rgba(0,0,0,0.4)] group shrink-0"
          >
            <span className="text-base">{c.flag}</span>
            <span className="text-xs font-medium text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
              {c.name}
            </span>
          </Link>
        ))}
      </div>

      {/* Quick Action Badges */}
      <div className="flex items-center gap-2 pointer-events-auto shrink-0">
        <button
          onClick={handleRandomCountry}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[#152236]/90 hover:bg-[#2BA8B8]/20 border border-[var(--color-border)] hover:border-[#55D6E8] text-xs font-medium text-[#E8EEF7] hover:text-[#55D6E8] backdrop-blur-md transition-all"
        >
          <span>🎲</span>
          <span>Random Country</span>
        </button>

        <Link
          href="/compare"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[#101B2C]/80 hover:bg-[#152236] border border-[var(--color-border)] hover:border-[#55D6E8]/40 text-xs font-medium text-[#94A3B8] hover:text-[#E8EEF7] backdrop-blur-md transition-all"
        >
          <span>⚖️</span>
          <span>Compare</span>
        </Link>

        <Link
          href="/learn"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[#101B2C]/80 hover:bg-[#152236] border border-[var(--color-border)] hover:border-[#55D6E8]/40 text-xs font-medium text-[#94A3B8] hover:text-[#E8EEF7] backdrop-blur-md transition-all"
        >
          <span>🧠</span>
          <span>Quiz</span>
        </Link>
      </div>
    </div>
  );
}
