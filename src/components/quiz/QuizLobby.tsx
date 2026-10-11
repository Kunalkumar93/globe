"use client";

import React, { useState } from "react";
import type { QuizCategory, QuizDifficulty } from "@/types/quiz";

interface QuizLobbyProps {
  onStartQuiz: (
    category: QuizCategory | "mixed",
    difficulty: QuizDifficulty | "all",
    questionCount: number
  ) => void;
}

const CATEGORIES: {
  id: QuizCategory | "mixed";
  title: string;
  icon: string;
  desc: string;
}[] = [
  {
    id: "mixed",
    title: "Global Odyssey (Mixed)",
    icon: "🌟",
    desc: "A diverse rotation of flags, capitals, geography, and ancient world landmarks.",
  },
  {
    id: "capital",
    title: "Sovereign Capitals",
    icon: "🏛️",
    desc: "Test your mastery of world federal capitals, historic seats, and planned cities.",
  },
  {
    id: "flag",
    title: "National Flags",
    icon: "🚩",
    desc: "Identify sovereign emblems, symbolic colors, crests, and unique geometric banners.",
  },
  {
    id: "geography",
    title: "Physical Geography",
    icon: "🗺️",
    desc: "Coastlines, mountain systems, landlocked states, major river basins, and territories.",
  },
  {
    id: "landmark",
    title: "Monuments & Wonders",
    icon: "🗽",
    desc: "Iconic architectural marvels, ancient citadels, and natural world wonders.",
  },
];

const DIFFICULTIES: { id: QuizDifficulty | "all"; label: string; badge: string }[] = [
  { id: "all", label: "All Tiers", badge: "bg-slate-700/50 text-slate-300" },
  { id: "easy", label: "Explorer (Easy)", badge: "bg-emerald-900/40 text-emerald-300 border-emerald-500/30" },
  { id: "medium", label: "Navigator (Medium)", badge: "bg-cyan-900/40 text-cyan-300 border-cyan-500/30" },
  { id: "hard", label: "Cartographer (Hard)", badge: "bg-rose-900/40 text-rose-300 border-rose-500/30" },
];

const QUESTION_COUNTS = [5, 8, 10];

export default function QuizLobby({ onStartQuiz }: QuizLobbyProps) {
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | "mixed">("mixed");
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty | "all">("all");
  const [questionCount, setQuestionCount] = useState<number>(8);

  const handleStart = () => {
    onStartQuiz(selectedCategory, selectedDifficulty, questionCount);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/20 mb-3">
          <span>🎓</span>
          <span>Screen G — Knowledge & Learning Center</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#E8EEF7] tracking-tight mb-3">
          WorldSphere Geography Quiz
        </h1>
        <p className="text-sm sm:text-base text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
          Test and expand your global knowledge with verified questions on world capitals, sovereign flags, territorial geography, and ancient world heritage.
        </p>
      </div>

      {/* Category Selection Grid */}
      <div className="mb-8">
        <label className="block text-xs font-mono text-[#94A3B8] uppercase tracking-wider mb-3">
          1. Select Category
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-4 rounded-[var(--radius-lg)] border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#101B2C] border-[#55D6E8] shadow-[0_4px_24px_rgba(85,214,232,0.2)] ring-1 ring-[#55D6E8]"
                    : "ws-panel border-[var(--color-border)] hover:border-[#55D6E8]/40 hover:bg-[#152236]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-3xl">{cat.icon}</span>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-[#55D6E8] shadow-[0_0_8px_#55D6E8]" />
                  )}
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${isSelected ? "text-[#55D6E8]" : "text-[#E8EEF7]"}`}>
                    {cat.title}
                  </h3>
                  <p className="text-[11px] text-[#94A3B8] mt-1 leading-relaxed">
                    {cat.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Difficulty & Length Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Difficulty */}
        <div className="ws-panel p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <label className="block text-xs font-mono text-[#94A3B8] uppercase tracking-wider mb-3">
            2. Choose Difficulty
          </label>
          <div className="grid grid-cols-2 gap-2">
            {DIFFICULTIES.map((diff) => {
              const isSelected = selectedDifficulty === diff.id;
              return (
                <button
                  key={diff.id}
                  onClick={() => setSelectedDifficulty(diff.id)}
                  className={`px-3 py-2.5 rounded-[var(--radius-md)] text-xs font-semibold border transition-all text-left flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "bg-[#55D6E8]/15 border-[#55D6E8] text-[#55D6E8]"
                      : "bg-[#070B14] border-[var(--color-border)] text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
                  }`}
                >
                  <span>{diff.label}</span>
                  {isSelected && <span className="text-[#55D6E8]">✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count */}
        <div className="ws-panel p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)]">
          <label className="block text-xs font-mono text-[#94A3B8] uppercase tracking-wider mb-3">
            3. Session Length
          </label>
          <div className="grid grid-cols-3 gap-2">
            {QUESTION_COUNTS.map((cnt) => {
              const isSelected = questionCount === cnt;
              return (
                <button
                  key={cnt}
                  onClick={() => setQuestionCount(cnt)}
                  className={`py-3 rounded-[var(--radius-md)] text-xs font-bold border transition-all cursor-pointer text-center ${
                    isSelected
                      ? "bg-[#55D6E8]/15 border-[#55D6E8] text-[#55D6E8] shadow-[0_0_12px_rgba(85,214,232,0.2)]"
                      : "bg-[#070B14] border-[var(--color-border)] text-[#94A3B8] hover:text-[#E8EEF7] hover:bg-[#152236]"
                  }`}
                >
                  <div className="text-base">{cnt}</div>
                  <div className="text-[10px] font-mono text-[#64748B]">Questions</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Start Button CTA */}
      <div className="text-center">
        <button
          onClick={handleStart}
          className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-[var(--radius-md)] text-sm font-bold bg-gradient-to-r from-[#2BA8B8] to-[#55D6E8] text-[#070B14] hover:shadow-[0_0_24px_rgba(85,214,232,0.5)] transition-all hover:scale-[1.02] cursor-pointer"
        >
          <span>🚀</span>
          <span>Start Challenge ({questionCount} Questions)</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
