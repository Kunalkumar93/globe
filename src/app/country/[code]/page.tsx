import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import AppHeader from "@/components/layout/AppHeader";
import CountryWorkspaceView from "@/components/country/CountryWorkspaceView";
import { getCountryByCode, getCountryByAlpha2, searchCountries } from "@/lib/country-registry";
import { getCountryProfile, getBaselineProfile } from "@/lib/country-data";
import type { CountryProfile } from "@/types/country";

export const instant = false;

interface PageProps {
  params: Promise<{ code: string }>;
}

/**
 * Resolves a URL parameter (code, alpha-2, or name) to a canonical CountryRecord.
 */
function resolveCountry(param: string) {
  const code = param.trim().toUpperCase();
  // 1. Direct ISO alpha-3
  let record = getCountryByCode(code);
  if (record) return record;

  // 2. Direct ISO alpha-2
  record = getCountryByAlpha2(code);
  if (record) return record;

  // 3. Fallback search by alias/name
  const search = searchCountries(param, 1);
  if (search.length > 0) {
    record = getCountryByCode(search[0].code);
    if (record) return record;
  }

  return undefined;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const record = resolveCountry(code);

  if (!record) {
    return {
      title: "Country Not Found — WorldSphere",
      description: "The requested country could not be located in the WorldSphere registry.",
    };
  }

  return {
    title: `${record.name} ${record.flagEmoji || ""} — WorldSphere 3D Explorer`,
    description: `Explore geographic, economic, and cultural facts for ${record.name}. Sourced from World Bank, Wikimedia, and ISO data.`,
    keywords: [record.name, record.code, "Geography", "WorldSphere", "World Explorer"],
  };
}

function CountryLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#070B14] text-[#E8EEF7] flex flex-col">
      <Suspense fallback={<div className="h-14 border-b border-[var(--color-border)]" />}>
        <AppHeader />
      </Suspense>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 pt-20 pb-16 flex flex-col gap-6">
        <div className="w-full h-44 ws-skeleton rounded-[var(--radius-xl)]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 ws-skeleton rounded-[var(--radius-md)]" />
          ))}
        </div>
        <div className="w-full h-64 ws-skeleton rounded-[var(--radius-lg)] mt-4" />
      </main>
    </div>
  );
}

function CountryNotFound({ code }: { code: string }) {
  return (
    <div className="min-h-screen bg-[#070B14] text-[#E8EEF7] flex flex-col">
      <Suspense fallback={<div className="h-14 border-b border-[var(--color-border)]" />}>
        <AppHeader />
      </Suspense>
      <main className="flex-1 flex items-center justify-center p-6 pt-24">
        <div className="max-w-md w-full ws-panel p-8 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-[#F87171]/15 border border-[#F87171]/30 flex items-center justify-center text-2xl text-[#F87171] mb-4">
            🌍
          </div>
          <h1 className="text-xl font-bold mb-2">Country Not Found</h1>
          <p className="text-sm text-[#94A3B8] mb-6">
            Could not locate a country matching <code className="text-[#55D6E8] font-mono">&quot;{code}&quot;</code> in the canonical ISO registry.
          </p>
          <div className="flex gap-3">
            <Link href="/" className="ws-btn-primary">
              Return to 3D Globe
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

async function CountryContent({ params }: PageProps) {
  const { code } = await params;
  const record = resolveCountry(code);

  if (!record) {
    return <CountryNotFound code={code} />;
  }

  // Instant baseline profile guarantees sub-50ms page transitions
  const baseline = getBaselineProfile(record.code);
  if (!baseline) {
    return <CountryNotFound code={code} />;
  }

  // Quick race with cache or fast network (up to 300ms max on server), otherwise baseline immediately
  let profile: CountryProfile | null = null;
  try {
    profile = await Promise.race([
      getCountryProfile(record.code),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 300)),
    ]);
  } catch {
    profile = null;
  }

  return <CountryWorkspaceView key={record.code} profile={profile || baseline} />;
}

export default function CountryPage({ params }: PageProps) {
  return (
    <Suspense fallback={<CountryLoadingSkeleton />}>
      <CountryContent params={params} />
    </Suspense>
  );
}
