"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#070B14] text-[#E8EEF7] flex flex-col">
      <AppHeader />

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
        <div className="w-20 h-20 rounded-full bg-[#152236] border border-[#F87171]/40 flex items-center justify-center text-4xl mb-6 shadow-[0_0_24px_rgba(248,113,113,0.2)]">
          ⚠️
        </div>

        <span className="text-xs font-mono uppercase tracking-widest text-[#F87171] mb-2">
          Telemetry Alert
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#E8EEF7] mb-3">
          Something went wrong
        </h1>

        <p className="text-sm text-[#94A3B8] leading-relaxed mb-8">
          An unexpected interruption occurred while communicating with the planetary data subsystems.
        </p>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-[var(--radius-md)] bg-[#55D6E8] text-[#070B14] font-semibold text-sm hover:bg-[#7AE4F2] transition-all shadow-[0_0_16px_rgba(85,214,232,0.3)]"
          >
            ↻ Try Again
          </button>

          <Link
            href="/"
            className="ws-btn-ghost text-sm"
          >
            ← Return to 3D Globe
          </Link>
        </div>
      </main>
    </div>
  );
}
