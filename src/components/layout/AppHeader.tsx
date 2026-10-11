"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { searchCountries } from "@/lib/country-registry";
import { useExploreStore } from "@/lib/explore-store";

export default function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const selectCountry = useExploreStore((s) => s.selectCountry);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchCountries(query, 7);
  }, [query]);

  // Click outside to dismiss search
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

  const handleSelect = (code: string) => {
    setIsOpen(false);
    setQuery("");

    if (pathname === "/") {
      selectCountry(code);
    } else {
      router.push(`/country/${code.toLowerCase()}`);
    }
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
        handleSelect(results[selectedIndex].code);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const navItems = [
    { label: "Explore", href: "/" },
    { label: "Countries", href: "/#countries" },
    { label: "Compare", href: "/compare" },
    { label: "Maps", href: "/#maps" },
    { label: "Quizzes", href: "/learn" },
    { label: "Travel", href: "/#travel" },
    { label: "Saved", href: "/saved" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 md:px-8 py-3 flex items-center justify-between ws-glass border-b border-[var(--color-border)]">
      {/* Left: Brand Logo & Primary Navigation */}
      <div className="flex items-center gap-6 lg:gap-8">
        <Link href="/" className="flex items-center gap-2.5 group focus:outline-none">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#2BA8B8] via-[#55D6E8] to-[#E8EEF7] p-[1.5px] shadow-[0_0_12px_rgba(85,214,232,0.4)] group-hover:shadow-[0_0_18px_rgba(85,214,232,0.7)] transition-all flex items-center justify-center">
            <span className="text-xs">🌐</span>
          </div>
          <span className="text-base font-bold tracking-tight text-[#E8EEF7] group-hover:text-[#55D6E8] transition-colors">
            WorldSphere
          </span>
        </Link>

        {/* Mockup Navigation Items */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                ? false
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`px-3 py-1.5 text-xs lg:text-sm font-medium rounded-[var(--radius-md)] transition-all ${
                  isActive
                    ? "text-[#55D6E8] font-semibold border-b-2 border-[#55D6E8] rounded-b-none"
                    : "text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]/40"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Right: Quick Search Input & Controls */}
      <div className="flex items-center gap-3">
        {/* Search Bar */}
        <div ref={searchRef} className="relative w-48 sm:w-64 md:w-72">
          <div className="relative flex items-center">
            <svg
              className="absolute left-3 w-3.5 h-3.5 text-[#94A3B8] pointer-events-none"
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
              placeholder="Search country, capital, code..."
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
              className="w-full pl-8 pr-7 py-1.5 bg-[#152236]/80 text-xs sm:text-sm text-[#E8EEF7] placeholder-[#94A3B8] border border-[var(--color-border)] rounded-[var(--radius-md)] focus:outline-none focus:border-[#55D6E8] focus:shadow-[0_0_12px_rgba(85,214,232,0.25)] transition-all"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-2 text-xs text-[#94A3B8] hover:text-[#E8EEF7]"
                title="Clear"
              >
                ✕
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#101B2C] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-[0_8px_32px_rgba(0,0,0,0.7)] backdrop-blur-md overflow-hidden z-50">
              <ul className="py-1">
                {results.map((c, idx) => (
                  <li
                    key={c.code}
                    onClick={() => handleSelect(c.code)}
                    className={`px-3 py-2 flex items-center justify-between cursor-pointer transition-colors ${
                      idx === selectedIndex
                        ? "bg-[#152236] text-[#55D6E8]"
                        : "text-[#E8EEF7] hover:bg-[#152236]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base leading-none">{c.flagEmoji || "🌐"}</span>
                      <div>
                        <div className="text-xs sm:text-sm font-medium">{c.name}</div>
                        {c.capital && (
                          <div className="text-[10px] text-[#94A3B8]">
                            Capital: {c.capital}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#070B14]/60 text-[#94A3B8] border border-[var(--color-border)]">
                      {c.code}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Theme / Settings Button */}
        <button
          className="w-8 h-8 rounded-[var(--radius-md)] border border-[var(--color-border)] flex items-center justify-center text-[#94A3B8] hover:text-[#55D6E8] hover:bg-[#152236] transition-colors focus:outline-none"
          title="WorldSphere Ambient Theme"
        >
          <span className="text-xs">☼</span>
        </button>
      </div>
    </header>
  );
}
