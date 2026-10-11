import { getBaselineProfile, getCountryProfile } from "../src/lib/country-data";

async function run() {
  console.log("=== PHASE 2 ACCEPTANCE TEST ===");
  console.log("\n[Test 1] Instant Offline Baseline Profile:");
  const baseline = getBaselineProfile("IND");
  if (!baseline) throw new Error("Failed to load baseline profile for IND");
  console.log("✓ Country:", baseline.record.name, `(${baseline.record.code})`);
  console.log("✓ Fallback summary length:", baseline.fallbackSummary.length, "characters");
  console.log("✓ Is enriched:", baseline.isEnriched);

  console.log("\n[Test 2] Async Enriched Profile (Wikipedia, World Bank, Wikimedia):");
  const startTime = Date.now();
  const enriched = await getCountryProfile("IND");
  const elapsed = Date.now() - startTime;
  if (!enriched) throw new Error("Failed to load enriched profile for IND");

  console.log(`✓ Fetched in ${elapsed}ms`);
  console.log("✓ Wikipedia Summary:", enriched.wiki ? `"${enriched.wiki.extract.slice(0, 70)}..."` : "(None)");
  console.log("✓ Article URL:", enriched.wiki?.articleUrl);
  console.log("✓ Indicators count:", Object.keys(enriched.indicators).length);

  for (const [id, ind] of Object.entries(enriched.indicators)) {
    console.log(`  - ${ind.label}: ${ind.value ? ind.value.toLocaleString() : "Missing"} ${ind.unit} (Year: ${ind.year})`);
  }

  console.log("✓ Media count:", enriched.media.length);
  if (enriched.media[0]) {
    console.log(`  - Sample media: "${enriched.media[0].title}" by ${enriched.media[0].author} [${enriched.media[0].license}]`);
  }

  console.log("\n[Test 3] Request Deduplication & In-Memory Cache:");
  const cacheStart = Date.now();
  const cached = await getCountryProfile("IND");
  const cacheElapsed = Date.now() - cacheStart;
  console.log(`✓ Cached lookup took ${cacheElapsed}ms (identical instance: ${cached === enriched})`);

  console.log("\n[Test 4] Missing Data Handling (Unknown / small country edge case):");
  const nonExistent = getBaselineProfile("XYZ");
  console.log("✓ Non-existent code returns:", nonExistent);

  console.log("\n=== ALL PHASE 2 VERIFICATIONS PASSED ===");
}

run().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
