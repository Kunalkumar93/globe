import React from "react";
import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#070B14] text-[#E8EEF7] flex flex-col">
      <AppHeader />

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
        <div className="w-20 h-20 rounded-full bg-[#152236] border border-[#55D6E8]/30 flex items-center justify-center text-4xl mb-6 shadow-[0_0_24px_rgba(85,214,232,0.2)]">
          🌐
        </div>

        <span className="text-xs font-mono uppercase tracking-widest text-[#55D6E8] mb-2">
          Coordinates Not Found • Error 404
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#E8EEF7] mb-3">
          Lost in Orbit
        </h1>

        <p className="text-sm text-[#94A3B8] leading-relaxed mb-8">
          The country, route, or celestial destination you requested does not exist on WorldSphere or has migrated to another sector.
        </p>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-[var(--radius-md)] bg-[#55D6E8] text-[#070B14] font-semibold text-sm hover:bg-[#7AE4F2] transition-all shadow-[0_0_16px_rgba(85,214,232,0.3)]"
          >
            ← Return to 3D Globe
          </Link>

          <Link
            href="/discover"
            className="ws-btn-ghost text-sm"
          >
            Discover Places
          </Link>
        </div>
      </main>
    </div>
  );
}
