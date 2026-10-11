import React, { Suspense } from "react";
import type { Metadata } from "next";
import AppHeader from "@/components/layout/AppHeader";
import QuizView from "@/components/quiz/QuizView";

export const metadata: Metadata = {
  title: "Geography Quizzes & Learning Center | WorldSphere",
  description:
    "Test your global knowledge across world capitals, national flags, physical geography, and world wonders with verified interactive challenges.",
};

export default function QuizPage() {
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
        <QuizView />
      </main>
    </div>
  );
}
