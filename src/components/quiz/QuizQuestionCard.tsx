"use client";

import React, { useState, useEffect } from "react";
import type { QuizQuestion } from "@/types/quiz";

interface QuizQuestionCardProps {
  question: QuizQuestion;
  currentIndex: number;
  totalQuestions: number;
  currentScore: number;
  streak: number;
  onAnswer: (selectedChoiceIndex: number, isCorrect: boolean) => void;
  onNext: () => void;
  isLastQuestion: boolean;
}

export default function QuizQuestionCard({
  question,
  currentIndex,
  totalQuestions,
  currentScore,
  streak,
  onAnswer,
  onNext,
  isLastQuestion,
}: QuizQuestionCardProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState<boolean>(false);

  const handleSelectChoice = React.useCallback(
    (index: number) => {
      if (hasAnswered) return; // Prevent duplicate scoring/clicks
      setSelectedIndex(index);
      setHasAnswered(true);
      const isCorrect = index === question.correctChoiceIndex;
      onAnswer(index, isCorrect);
    },
    [hasAnswered, question.correctChoiceIndex, onAnswer]
  );

  // Keyboard accessibility for choices 1-4 and Enter for Next
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hasAnswered) {
        if (e.key === "1") handleSelectChoice(0);
        else if (e.key === "2") handleSelectChoice(1);
        else if (e.key === "3") handleSelectChoice(2);
        else if (e.key === "4") handleSelectChoice(3);
      } else {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasAnswered, handleSelectChoice, onNext]);

  const progressPercent = Math.round(((currentIndex + 1) / totalQuestions) * 100);

  return (
    <div className="w-full max-w-3xl mx-auto py-4 animate-fadeIn">
      {/* Top Status Bar: Progress, Score & Streak */}
      <div className="ws-panel p-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] mb-6 shadow-md">
        <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8] mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[#55D6E8] font-bold">
              Question {currentIndex + 1}
            </span>
            <span>of {totalQuestions}</span>
          </div>

          <div className="flex items-center gap-4">
            {streak > 1 && (
              <span className="flex items-center gap-1 text-[#F59E0B] font-bold animate-pulse">
                <span>🔥</span>
                <span>{streak} Streak!</span>
              </span>
            )}
            <div>
              Score: <strong className="text-[#E8EEF7]">{currentScore}</strong> / {currentIndex + (hasAnswered ? 1 : 0)}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#070B14] rounded-full h-1.5 overflow-hidden border border-[var(--color-border)]/50">
          <div
            className="h-full bg-gradient-to-r from-[#0284C7] to-[#55D6E8] transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Question Card */}
      <div className="ws-panel p-6 sm:p-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] shadow-xl mb-6">
        {/* Badges Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#152236] text-[#A5C0E0] border border-[var(--color-border)] capitalize">
              {question.category}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-[#64748B] border border-[var(--color-border)] capitalize">
              {question.difficulty}
            </span>
          </div>

          {question.flagEmoji && (
            <span className="text-3xl leading-none">{question.flagEmoji}</span>
          )}
        </div>

        {/* Question Prompt */}
        <h2 className="text-xl sm:text-2xl font-bold text-[#E8EEF7] leading-snug mb-6">
          {question.prompt}
        </h2>

        {/* 4 Answer Choices */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {question.choices.map((choice, idx) => {
            const isSelected = selectedIndex === idx;
            const isCorrectAnswer = idx === question.correctChoiceIndex;

            let buttonStyle = "bg-[#070B14] border-[var(--color-border)] text-[#E8EEF7] hover:border-[#55D6E8]/60 hover:bg-[#152236]";
            let badgeStyle = "bg-[#152236] text-[#94A3B8]";

            if (hasAnswered) {
              if (isCorrectAnswer) {
                // Correct answer always glows emerald
                buttonStyle = "bg-emerald-950/50 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500 shadow-[0_0_16px_rgba(16,185,129,0.2)]";
                badgeStyle = "bg-emerald-500 text-[#070B14] font-bold";
              } else if (isSelected && !isCorrectAnswer) {
                // User's wrong selection highlights rose/red
                buttonStyle = "bg-rose-950/50 border-rose-500 text-rose-200 ring-1 ring-rose-500 shadow-[0_0_16px_rgba(244,63,94,0.2)]";
                badgeStyle = "bg-rose-500 text-white font-bold";
              } else {
                // Unselected wrong answers dim
                buttonStyle = "bg-[#070B14]/60 border-[var(--color-border)]/40 text-[#64748B] opacity-60";
                badgeStyle = "bg-[#152236]/40 text-[#64748B]";
              }
            }

            return (
              <button
                key={idx}
                disabled={hasAnswered}
                onClick={() => handleSelectChoice(idx)}
                className={`p-4 rounded-[var(--radius-md)] border text-left flex items-center justify-between transition-all duration-200 cursor-pointer ${buttonStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono shrink-0 transition-colors ${badgeStyle}`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-sm font-semibold">{choice}</span>
                </div>

                {hasAnswered && (
                  <span className="text-base font-bold">
                    {isCorrectAnswer ? "✓" : isSelected ? "✕" : ""}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Explanation Banner */}
        {hasAnswered && (
          <div className="p-4 rounded-[var(--radius-md)] bg-[#101B2C] border border-[var(--color-border)] mb-6 animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <span className="text-lg">
                {selectedIndex === question.correctChoiceIndex ? "💡" : "ℹ️"}
              </span>
              <div className="flex-1">
                <div className="text-xs font-bold text-[#E8EEF7] mb-1">
                  {selectedIndex === question.correctChoiceIndex
                    ? "Correct!"
                    : `Incorrect. The correct answer is ${question.choices[question.correctChoiceIndex]}.`}
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {question.explanation}
                </p>
                {question.sourceUrl && (
                  <a
                    href={question.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-[#55D6E8] hover:underline mt-2"
                  >
                    <span>Read verified source archive</span>
                    <span>↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Next Question / Finish Action Button */}
        {hasAnswered && (
          <div className="flex justify-end">
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[var(--radius-md)] text-xs font-bold bg-[#55D6E8] text-[#070B14] hover:bg-[#66e2f4] transition-all shadow-md cursor-pointer animate-fadeIn"
            >
              <span>{isLastQuestion ? "Complete & See Summary 🏆" : "Next Question →"}</span>
              <span className="text-[10px] font-mono opacity-80">(Press Enter)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
