"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { QuizSessionSummary } from "@/types/quiz";
import { useExploreStore } from "@/lib/explore-store";

interface QuizSummaryProps {
  summary: QuizSessionSummary;
  onRestart: () => void;
  onChangeCategory: () => void;
}

export default function QuizSummary({
  summary,
  onRestart,
  onChangeCategory,
}: QuizSummaryProps) {
  const router = useRouter();
  const selectCountry = useExploreStore((s) => s.selectCountry);

  const { scorePercentage, correctAnswers, totalQuestions, answers } = summary;

  const handleExploreOnGlobe = (code?: string) => {
    if (!code) return;
    selectCountry(code);
    router.push("/");
  };

  const getPerformanceEvaluation = () => {
    if (scorePercentage >= 90) {
      return {
        title: "Master Cartographer",
        icon: "🌟",
        subtitle: "Exceptional mastery of world capitals, flags, borders, and heritage!",
        color: "text-[#34D399]",
      };
    }
    if (scorePercentage >= 70) {
      return {
        title: "Senior Navigator",
        icon: "🧭",
        subtitle: "Impressive global fluency across world geography and cultures.",
        color: "text-[#38BDF8]",
      };
    }
    if (scorePercentage >= 50) {
      return {
        title: "World Explorer",
        icon: "🗺️",
        subtitle: "Solid geographic foundations with room to master challenging trivia.",
        color: "text-[#FBBF24]",
      };
    }
    return {
      title: "Apprentice Scout",
      icon: "🔭",
      subtitle: "Great start! Review your missed questions below and try another round.",
      color: "text-[#F87171]",
    };
  };

  const evalInfo = getPerformanceEvaluation();

  return (
    <div className="w-full max-w-4xl mx-auto py-6 animate-fadeIn">
      {/* Score Hero Card */}
      <div className="ws-panel p-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] text-center mb-8 shadow-xl">
        <div className="text-5xl mb-3">{evalInfo.icon}</div>
        <h2 className={`text-2xl sm:text-3xl font-extrabold mb-1 ${evalInfo.color}`}>
          {evalInfo.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#94A3B8] max-w-md mx-auto mb-6">
          {evalInfo.subtitle}
        </p>

        {/* Big Score Counter */}
        <div className="inline-flex items-baseline gap-2 px-6 py-3 rounded-[var(--radius-lg)] bg-[#070B14] border border-[var(--color-border)] mb-6 shadow-inner">
          <span className="text-4xl sm:text-5xl font-black font-mono text-[#55D6E8]">
            {correctAnswers}
          </span>
          <span className="text-xl sm:text-2xl font-mono text-[#64748B]">
            / {totalQuestions}
          </span>
          <span className="text-xs font-mono text-[#94A3B8] ml-2">
            ({scorePercentage}%)
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onRestart}
            className="px-6 py-3 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-all shadow-md cursor-pointer"
          >
            ↺ Play Again (New Questions)
          </button>
          <button
            onClick={onChangeCategory}
            className="px-6 py-3 rounded-[var(--radius-md)] text-xs font-bold bg-[#152236] text-[#E8EEF7] border border-[var(--color-border)] hover:bg-[#1E2E48] transition-all cursor-pointer"
          >
            ⚙ Change Category & Tiers
          </button>
        </div>
      </div>

      {/* Question Review Section */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-[#E8EEF7] mb-4 flex items-center gap-2">
          <span>📋</span>
          <span>Session Review & Explanations</span>
        </h3>

        <div className="space-y-4">
          {answers.map((ans, idx) => {
            const { question, isCorrect, selectedChoiceIndex } = ans;
            const userChoice = question.choices[selectedChoiceIndex];
            const correctChoice = question.choices[question.correctChoiceIndex];

            return (
              <div
                key={question.id || idx}
                className="ws-panel p-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isCorrect
                          ? "bg-emerald-900/50 text-emerald-300 border border-emerald-500/50"
                          : "bg-rose-900/50 text-rose-300 border border-rose-500/50"
                      }`}
                    >
                      {isCorrect ? "✓" : "✕"}
                    </span>
                    <span className="text-xs font-mono text-[#94A3B8]">
                      Question {idx + 1} • {question.category}
                    </span>
                    {question.flagEmoji && (
                      <span className="text-lg">{question.flagEmoji}</span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-[#E8EEF7] mb-2 leading-snug">
                    {question.prompt}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3">
                    <div
                      className={`p-2 rounded bg-[#070B14] border ${
                        isCorrect ? "border-emerald-500/40 text-emerald-300" : "border-rose-500/40 text-rose-300"
                      }`}
                    >
                      Your answer: <strong>{userChoice}</strong>
                    </div>
                    {!isCorrect && (
                      <div className="p-2 rounded bg-[#070B14] border border-emerald-500/40 text-emerald-300">
                        Correct answer: <strong>{correctChoice}</strong>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-[#94A3B8] leading-relaxed">
                    {question.explanation}
                  </p>
                </div>

                {/* Country Links if applicable */}
                {question.countryCode && (
                  <div className="flex md:flex-col items-center gap-2 shrink-0 self-end md:self-start">
                    <button
                      onClick={() => handleExploreOnGlobe(question.countryCode)}
                      title="View on 3D Globe"
                      className="px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#55D6E8]/10 text-[#55D6E8] border border-[#55D6E8]/30 hover:bg-[#55D6E8] hover:text-[#070B14] transition-all cursor-pointer whitespace-nowrap"
                    >
                      🌐 Globe
                    </button>
                    <Link
                      href={`/country/${question.countryCode}`}
                      className="px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-semibold bg-[#152236] text-[#E8EEF7] border border-[var(--color-border)] hover:bg-[#1E2E48] transition-all text-center whitespace-nowrap"
                    >
                      Dossier →
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
