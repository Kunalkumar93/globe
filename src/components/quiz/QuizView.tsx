"use client";

import React, { useState } from "react";
import type {
  QuizCategory,
  QuizDifficulty,
  QuizQuestion,
  UserAnswer,
  QuizSessionSummary,
} from "@/types/quiz";
import { generateQuizSession, computeSessionSummary } from "@/lib/quiz-service";
import QuizLobby from "./QuizLobby";
import QuizQuestionCard from "./QuizQuestionCard";
import QuizSummary from "./QuizSummary";

type QuizMode = "lobby" | "in_progress" | "summary";

export default function QuizView() {
  const [mode, setMode] = useState<QuizMode>("lobby");
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | "mixed">("mixed");
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty | "all">("all");
  const [questionCount, setQuestionCount] = useState<number>(8);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [streak, setStreak] = useState<number>(0);
  const [summary, setSummary] = useState<QuizSessionSummary | null>(null);

  const startQuiz = (
    category: QuizCategory | "mixed",
    difficulty: QuizDifficulty | "all",
    count: number
  ) => {
    setSelectedCategory(category);
    setSelectedDifficulty(difficulty);
    setQuestionCount(count);

    const sessionQuestions = generateQuizSession(category, difficulty, count);
    setQuestions(sessionQuestions);
    setCurrentIndex(0);
    setAnswers([]);
    setStreak(0);
    setSummary(null);
    setMode("in_progress");
  };

  const handleAnswer = (selectedChoiceIndex: number, isCorrect: boolean) => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        selectedChoiceIndex,
        isCorrect,
        question: currentQ,
      },
    ]);

    setStreak((prev) => (isCorrect ? prev + 1 : 0));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Finished all questions: calculate summary
      const finalSummary = computeSessionSummary(
        answers,
        selectedCategory,
        selectedDifficulty
      );
      setSummary(finalSummary);
      setMode("summary");
    }
  };

  const handleRestart = () => {
    startQuiz(selectedCategory, selectedDifficulty, questionCount);
  };

  const handleChangeCategory = () => {
    setMode("lobby");
  };

  const currentScore = answers.filter((a) => a.isCorrect).length;

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-[#070B14] text-[#E8EEF7] py-8 px-4 sm:px-6 lg:px-10">
      {mode === "lobby" && <QuizLobby onStartQuiz={startQuiz} />}

      {mode === "in_progress" && questions[currentIndex] && (
        <QuizQuestionCard
          key={questions[currentIndex].id}
          question={questions[currentIndex]}
          currentIndex={currentIndex}
          totalQuestions={questions.length}
          currentScore={currentScore}
          streak={streak}
          onAnswer={handleAnswer}
          onNext={handleNext}
          isLastQuestion={currentIndex === questions.length - 1}
        />
      )}

      {mode === "summary" && summary && (
        <QuizSummary
          summary={summary}
          onRestart={handleRestart}
          onChangeCategory={handleChangeCategory}
        />
      )}
    </div>
  );
}
