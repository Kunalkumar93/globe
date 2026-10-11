# Implementation Guide

## Project: WorldSphere --- Interactive 3D World Explorer

**Document type:** Technical implementation plan and AI coding-agent
instructions\
**Use with:** The accompanying `PROJECT_REQUIREMENTS.md`\
**Approach:** Incremental, testable, staged development

------------------------------------------------------------------------

## 1. Purpose of This File

This guide explains how to implement the product requirements as a
working application. It is also intended to be supplied to an AI coding
agent as its technical execution brief.

The coding agent must follow the requirements document as the source of
truth. It must inspect the existing repository before changing files,
preserve working functionality, and implement the application in
verifiable milestones rather than generating a large, untested codebase
in one pass.

### Required outcome

A responsive, premium 3D world-explorer web application with: - A
realistic interactive Earth. - Reliable country selection and search. -
Structured country profiles with source-aware information. - Country
comparison and geographic/statistical layers. - Culture and destination
discovery. - Rankings and quizzes. - Saved countries, collections,
virtual tours, and local time. - Clear fallback states, maintainable
architecture, and a deployable demo.

AI conversational features are intentionally deferred until the initial
platform is stable.

------------------------------------------------------------------------

## 2. Recommended Stack

Use these technologies unless repository constraints or a verified
technical issue justify a documented alternative.

-   Next.js with App Router
-   TypeScript in strict mode where feasible
-   Tailwind CSS for styling
-   Three.js with React Three Fiber for the globe
-   A maintained globe/geographic interaction library if it materially
    simplifies country picking
-   GeoJSON or TopoJSON country boundaries
-   Recharts for standard comparison and trend charts
-   A validated, version-controlled local JSON country metadata snapshot as the dependable baseline; REST Countries may be used to help build/refresh that snapshot
-   World Bank API or another documented statistical source for supported economic/demographic indicators
-   Wikipedia REST API for article summaries and article links
-   Wikimedia Commons API for image/media discovery and licensing metadata
-   A centralized country-data service that normalizes local and external data before it reaches UI components
-   `Intl.DateTimeFormat` plus a reliable time-zone identifier/source
    for local time
-   Browser local storage for the first version of saved items and tours
-   Vercel or a comparable host for deployment

Do not add a backend database or authentication merely because they are
common in modern apps. Add them only if a required feature cannot be
delivered appropriately with the current architecture.

### Dependency discipline

Before installing a library: 1. Check the existing package manifest. 2.
Confirm the library is maintained and compatible with the installed
framework version. 3. Prefer one proven dependency over multiple
overlapping libraries. 4. Avoid unnecessary packages for small
utilities. 5. Document any important choice or limitation.

------------------------------------------------------------------------

## 3. Repository Inspection and Setup

Before coding: 1. Inspect the repository structure, package manager,
framework version, existing components, and current run scripts. 2. Run
the existing app and record any baseline errors. 3. Identify whether the
project already has a design system or components that should be reused.
4. Create or update a short `IMPLEMENTATION_STATUS.md` containing
milestones, completed work, known issues, and next steps. 5. Do not
delete or replace existing files without understanding their purpose. 6.
Keep a working Git checkpoint before major changes.

If starting from an empty repository: 1. Create the Next.js TypeScript
application with App Router. 2. Configure Tailwind CSS according to the
installed version. 3. Establish linting and type-checking scripts. 4.
Create the basic application shell. 5. Confirm that the app runs locally
before adding the globe.

Do not assume commands or configuration files are identical across
framework versions; inspect the installed versions first.

------------------------------------------------------------------------

## 4. Suggested Project Structure

Adapt this structure to the repository instead of forcing a complete
rewrite.

``` text
src/
  app/
    layout.tsx
    page.tsx
    country/
      [code]/
        page.tsx
    compare/
      page.tsx
    discover/
      page.tsx
    learn/
      page.tsx
    saved/
      page.tsx
  components/
    layout/
      AppHeader.tsx
      PrimaryNavigation.tsx
      ResponsiveNavigation.tsx
    globe/
      GlobeCanvas.tsx
      GlobeScene.tsx
      CountryBoundaries.tsx
      GlobeControls.tsx
      GlobeTooltip.tsx
      GlobeLegend.tsx
    country/
      CountryHero.tsx
      CountryQuickStats.tsx
      CountrySectionNav.tsx
      CountryOverview.tsx
      GeographySection.tsx
      EconomySection.tsx
      GovernmentSection.tsx
      CultureSection.tsx
      DestinationsSection.tsx
      SourcesSection.tsx
    comparison/
    discovery/
    quiz/
    saved/
    ui/
  data/
    countries/
    geographic/
    quizzes/
    destinations/
  lib/
    country-registry.ts
    country-data.ts
    source-attribution.ts
    formatters.ts
    storage.ts
    api-clients/
  hooks/
  types/
    country.ts
    geography.ts
    discovery.ts
  styles/
```

A module should be created when it serves a real feature. Avoid creating
dozens of empty files or speculative abstractions.

------------------------------------------------------------------------

## 5. Phase 1 --- Foundation and Globe Proof of Concept

### Goal

Prove that the core 3D interaction is feasible before investing in all
screens.

### Tasks

1.  Build the dark cinematic design shell and responsive navigation.
2.  Create a client-rendered globe component. Three.js/WebGL components
    should be isolated from server-rendered page code where needed.
3.  Add realistic Earth textures from a source whose usage terms permit
    the project.
4.  Add ambient lighting and restrained atmosphere effects.
5.  Add camera controls for rotate, zoom, and reset.
6.  Add country boundary geometry from a validated GeoJSON/TopoJSON
    source.
7.  Resolve pointer interaction to a canonical country code.
8.  Show a hover tooltip and selected-country highlight.
9.  Add a country search field using the same canonical registry.
10. Add a reduced-motion and WebGL-unavailable fallback.
11. Test performance before introducing decorative effects.

### Critical implementation note

Do not implement country selection as a simple nearest-point
approximation if accurate boundaries are available. Prefer a tested
country-picking implementation that maps globe interaction to geographic
polygons. If custom picking is needed, document the coordinate
transformation and test it carefully.

Test: - A large country. - A small country. - An island nation. - A
country with multiple disconnected polygons. - A country close to the
antimeridian.

### Phase 1 exit criteria

-   Globe renders without critical errors.
-   Rotate, zoom, reset, and search work.
-   Hover and selection identify the correct country for the test set.
-   Search and globe selection resolve to the same country record.
-   App remains usable if WebGL is unavailable.

Do not continue to full integration until these conditions are met.

------------------------------------------------------------------------

## 6. Phase 2 --- Canonical Country Registry and Data Layer

### 6.1 Canonical identity

Use ISO 3166-1 alpha-3 codes as stable identifiers where appropriate,
for example `IND`, `JPN`, and `FRA`. Treat the code as an internal key
and the display name as presentation data.

Geographic features, country metadata, comparison selections, quizzes,
saved records, and routes must all use the same key.

### 6.2 Type definitions

Start with a small, validated domain model and expand it as real fields
are integrated.

``` ts
export type SourceReference = {
  label: string;
  url: string;
  publisher?: string;
  accessedAt?: string;
  publicationYear?: number;
  license?: string;
};

export type CountryRecord = {
  code: string;
  name: string;
  officialName?: string;
  aliases: string[];
  capital: string[];
  region?: string;
  subregion?: string;
  population?: number;
  populationYear?: number;
  areaKm2?: number;
  currencies: {
    code: string;
    name?: string;
    symbol?: string;
  }[];
  languages: string[];
  flagUrl?: string;
  wikiUrl?: string;
  sources: SourceReference[];
};
```

Do not treat this example as a complete final schema. Add separate typed
records for: - Economic indicators. - Government and political
information. - Geographic and climate data. - Cities and destinations. -
Cuisine and cultural items. - Quiz questions. - Historical time
series. - Data-layer metadata.

### 6.3 API adapter design

Each external data provider should have a small adapter that: - Fetches
only the required fields. - Validates the response. - Maps
provider-specific fields to internal types. - Handles HTTP errors,
timeouts, missing values, and unexpected response shapes. - Returns a
consistent internal representation. - Preserves source URL and reference
date/year. - Does not expose secret keys to the browser.

Do not scatter direct `fetch()` calls throughout UI components.

### 6.4 Caching and resilience

-   Cache stable country metadata where appropriate.
-   Avoid fetching all country data repeatedly on every component
    render.
-   Use a local validated snapshot as a fallback for core country
    metadata if appropriate.
-   Respect API rate limits and terms.
-   Show loading and error states when data is unavailable.
-   Do not substitute fabricated data for failed requests.


### 6.5 Required provider split and data flow

Implement a hybrid model. The app must not hardcode country content inside components, and it must not depend on Wikipedia being available for the core profile to render.

**Provider responsibilities**

| Data need | Primary source | Required behavior |
|---|---|---|
| Country identity, capital, region, languages, currencies, area, aliases | Validated local JSON snapshot | Fast, predictable baseline; keyed by ISO alpha-3 |
| Population, GDP, GDP per capita, other numeric indicators | World Bank API or documented statistical dataset | Normalize values, units, indicator IDs, source, and reference year |
| Country summary and further reading | Wikipedia REST API | Fetch summary/article URL as optional enrichment; show source link |
| Destination and culture images | Wikimedia Commons API or curated licensed media | Retain media page, creator, license, and attribution data |
| Attractions, cuisine, festivals, cities | Curated structured records with trustworthy references; external APIs may supplement | Do not assume encyclopedic API coverage is complete |
| Country boundaries | Validated GeoJSON/TopoJSON dataset | Validate geometry and record dataset license |

### 6.6 Suggested module layout

Adapt to the existing repository rather than creating duplicate architecture, but keep responsibilities separated. A suitable pattern is:

```text
src/
  data/
    countries.json
    country-aliases.json
    fallback-summaries.json
  lib/
    country-data/
      types.ts
      registry.ts
      normalize.ts
      cache.ts
      providers/
        wikipedia.ts
        wikimedia-commons.ts
        world-bank.ts
        local-country-data.ts
  components/
    country/
    globe/
    comparison/
```

The names can change to fit the project. The architectural separation must remain.

### 6.7 Implementation rules for Wikipedia and Wikimedia Commons

- Use the documented Wikipedia REST API for summaries and article URLs; do not scrape HTML article pages.
- Use a validated article-title mapping or lookup step. Country display names do not always equal article titles, and redirects/disambiguation pages must be handled.
- Request only fields needed by the interface. Validate response status, content type, and response shape.
- Map external responses into internal `CountrySummary` and `MediaAsset` types; UI components must not depend directly on provider response shapes.
- Render article text as plain text or safely sanitized content. Never inject untrusted HTML into the page.
- For Commons assets, retain the original file page URL and available author/license/attribution fields. Filter out unsuitable or irrelevant results and provide a fallback when no acceptable image is found.
- Add bounded caching and request deduplication. If the app uses a server-side route or server data layer, avoid exposing credentials and avoid making the browser call multiple providers independently.
- Respect Wikimedia API policies and request identification guidance where applicable; use conservative concurrency and graceful rate-limit handling.
- Keep attribution visible near the relevant content or in a clearly accessible media-credit area.

### 6.8 Implementation rules for statistical data

- Use stable indicator IDs and documented API endpoints.
- Normalize values to a consistent internal shape, for example `{ countryCode, indicatorId, label, value, unit, year, source, sourceUrl }`.
- Do not assume the newest available year is the same for every country or indicator.
- Keep missing values as missing; never replace them with zero unless zero is the actual reported value.
- Comparison and ranking features must disclose source years and units and should exclude or clearly flag incomparable values.
- Cache data by provider, country code, indicator ID, and period as appropriate.

### 6.9 Cache and fallback policy

Use a two-layer fallback strategy:

1. **Baseline fallback:** local validated metadata and short fallback summaries keep the profile usable if external services fail.
2. **Cached enrichment:** previously retrieved summaries/media may be reused while within the chosen cache policy; show source attribution and do not imply that cached content is live.

Use a suitable cache mechanism for the current deployment: framework/server caching where supported, or an in-memory/browser cache for a prototype. Do not introduce a database solely for caching unless measured requirements justify it. Make cache lifetime configurable and document the trade-off between freshness and request volume.

### 6.10 Phase 2 acceptance tests — add to the existing exit criteria

- The country workspace renders essential data with network access to external providers disabled.
- Wikipedia summary loading does not block globe selection or the initial country profile.
- Wikipedia errors, missing article titles, redirects, empty extracts, and absent thumbnails produce a graceful fallback.
- Commons media includes appropriate source/credit/license information where available.
- World Bank missing values remain missing and do not become zero.
- Comparisons and rankings expose units, source, and year.
- Multiple UI components requesting the same country data do not trigger unnecessary duplicate requests.
- Provider-specific data is normalized before being consumed by UI components.
- No secret is included in client-side bundles or committed configuration.

------------------------------------------------------------------------

### Phase 2 exit criteria

-   The country registry loads and validates.
-   Search, globe selection, and country routes resolve to the same
    country.
-   Country profiles handle missing optional fields.
-   Visible statistical data has source and reference-year metadata
    where available.

------------------------------------------------------------------------

## 7. Phase 3 --- Country Workspace

### Screen behavior

Route format: `/country/[code]`, using the canonical country code.

Required components: 1. Country hero with flag, name, region, and short
description. 2. Quick statistics. 3. Section navigation. 4. Overview. 5.
Geography and climate. 6. Economy. 7. Government. 8. Cities. 9. Cuisine.
10. Culture and festivals. 11. Attractions and natural wonders. 12.
Interesting facts. 13. Sources and further reading.

### Implementation rules

-   Fetch/map country data through the data layer.
-   Do not duplicate the country record inside each section.
-   Render a clear not-found state for an unknown country code.
-   Keep the country hero useful even if optional content is missing.
-   Use skeletons or simple loading indicators rather than layout jumps.
-   Use image fallbacks and valid aspect ratios.
-   Distinguish verified data from editorial descriptions.
-   Use direct source URLs from validated data, not guessed URL
    templates.
-   Include a "Return to globe" or "Explore on globe" action.
-   Ensure the layout works on mobile.

### Phase 3 exit criteria

A user can select a country on the globe, open its profile, browse all
available sections, and follow source links without encountering broken
layout or fabricated values.

------------------------------------------------------------------------

## 8. Phase 4 --- Comparison Studio

### Implementation

1.  Create a country selector supporting two countries initially and a
    third when the layout remains clear.
2.  Reuse the canonical country registry.
3.  Create a shared metric definition containing label, unit, source,
    reference year, and formatting rules.
4.  Normalize units where appropriate.
5.  Show comparable data only when definitions align.
6.  Display missing values as unavailable rather than zero.
7.  Label chart axes, series, units, and years.
8.  Add replace/remove country controls and a reset action.
9.  Make the comparison usable on narrow screens.

### Metric examples

-   Population.
-   Area in km².
-   GDP, with currency and year.
-   GDP per capita, with currency and year.
-   Life expectancy where comparable data is available.
-   Language and other descriptive attributes where comparison is
    meaningful.

Do not compare nominal GDP to purchasing-power-parity GDP without
explicit distinction.

### Exit criteria

Users can compare at least two countries, understand what each value
represents, and identify missing or differently dated data.

------------------------------------------------------------------------

## 9. Phase 5 --- Geographic and Statistical Layers

### Implementation

1.  Define a registry of available layers.
2.  Every layer includes an ID, title, description, unit, data source,
    reference year, legend, and missing-data style.
3.  Add a layer selector to the globe controls.
4.  Apply the selected visual encoding to countries.
5.  Display the selected country's value on hover, click, or keyboard
    focus.
6.  Restore default globe colors when the layer is disabled.
7.  Do not enable a layer until its dataset and legend are validated.

Start with a well-supported population or economic indicator. Add
climate and terrain only when the correct dataset and rendering strategy
are available.

### Exit criteria

At least one layer works end-to-end, displays a clear legend and units,
and accurately maps values to the correct countries.

------------------------------------------------------------------------

## 10. Phase 6 --- Discovery, Rankings, and Media

### Discovery content model

``` ts
export type DiscoveryItem = {
  id: string;
  title: string;
  countryCode: string;
  category:
    | "city"
    | "cuisine"
    | "landmark"
    | "natural-wonder"
    | "festival"
    | "culture";
  summary: string;
  imageUrl?: string;
  imageCredit?: string;
  imageSourceUrl?: string;
  sourceUrl?: string;
};
```

Use curated and validated records. This type is an example to refine,
not a reason to invent records or image URLs.

### Requirements

-   Search and filter by category and country.
-   Use consistent cards and responsive image sizes.
-   Provide useful empty states.
-   Link each item to its country profile.
-   Display attribution where required.
-   Use permitted image sources and follow their licensing conditions.
-   Ensure content is respectful and avoids presenting a single
    tradition as universal.

### Rankings

Each ranking must define: - Metric. - Unit. - Source. - Reference
year. - Included entity type. - Sort direction.

Never describe a ranking as current without a verified date.

------------------------------------------------------------------------

## 11. Phase 7 --- Quizzes and Learning Center

### Quiz model

``` ts
export type QuizQuestion = {
  id: string;
  category: "flag" | "capital" | "geography" | "landmark";
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  choices: string[];
  correctChoiceIndex: number;
  explanation: string;
  countryCode?: string;
  sourceUrl?: string;
};
```

### Requirements

-   Use verified questions and answers.
-   Shuffle answer choices carefully while preserving the correct answer
    mapping.
-   Show progress and immediate feedback.
-   Prevent duplicate scoring from repeated clicks.
-   Show final score, explanations, and retry controls.
-   Make quiz controls keyboard accessible.
-   Do not rely on runtime AI generation for unverified factual
    questions.

------------------------------------------------------------------------

## 12. Phase 8 --- Saved Countries and Virtual Tours

### Persistence approach

Use a small storage adapter rather than reading and writing browser
storage throughout the UI.

Potential operations: - `getSavedItems()` - `saveItem(item)` -
`removeItem(id)` - `getTours()` - `createTour(tour)` -
`updateTour(tour)` - `deleteTour(id)` -
`reorderTourItems(tourId, orderedItemIds)`

Handle browser storage access only in client-side code. Include
versioning or safe parsing so malformed or older stored data does not
crash the application.

### Tour requirements

-   Create, rename, reorder, and delete lists.
-   Link each stop to a country or destination.
-   Show empty states.
-   Make clear that local-only data belongs to the current
    browser/device and is not synchronized to an account.

------------------------------------------------------------------------

## 13. Phase 9 --- Local Time

-   Use an IANA time-zone identifier such as `Asia/Tokyo`, not a fixed
    UTC offset.
-   Use `Intl.DateTimeFormat` for display.
-   Resolve city/country time zones from a documented data source.
-   Handle countries with multiple time zones by identifying the
    selected city or region.
-   Do not assume the capital's time represents the entire country.
-   Add the feature only after a reliable mapping exists.

------------------------------------------------------------------------

## 14. Visual Implementation Rules

### General

-   Centralize design tokens.
-   Use the chosen space-black/navy/cyan/cloud-white palette.
-   Keep text readable over imagery and glass panels.
-   Use consistent spacing, border radii, typography, and icon styles.
-   Use glow sparingly.
-   Use real imagery only where its source and usage are appropriate.
-   Maintain the same visual language across globe, country, comparison,
    discovery, and quiz screens.

### Motion

-   Slow idle rotation.
-   Smooth country focus transition.
-   Subtle panel and card transitions.
-   Pause motion during user manipulation.
-   Respect reduced-motion settings.
-   Avoid continuous animation loops that waste resources when not
    visible.

### Responsive design

-   Desktop: globe-first homepage and rich workspace.
-   Tablet: preserve the globe while reducing panel density.
-   Mobile: prioritize search, touch-friendly controls, and a compact
    country profile. Use a country list as an alternative to precise
    polygon tapping.
-   Do not require hover for any essential action.

------------------------------------------------------------------------

## 15. Testing and Quality Gates

Run appropriate checks after each phase: - TypeScript type check. -
Lint. - Production build. - Unit tests for mapping/formatting logic. -
Integration tests for search-to-profile and country selection. - Manual
globe interaction tests. - Responsive and keyboard tests. - API failure
and missing-data tests.

Where available, use browser automation for critical paths: 1. Open
homepage. 2. Search for a country. 3. Open its profile. 4. Navigate to
another profile. 5. Compare two countries. 6. Activate a data layer. 7.
Complete a quiz. 8. Save a country and reload. 9. Create and reorder a
tour. 10. Verify invalid route and API error handling.

Do not report a test as passing unless it was actually run.

------------------------------------------------------------------------

## 16. Deployment

1.  Keep configuration in environment variables where needed.
2.  Ensure no private keys are bundled into client code.
3.  Configure build and start commands for the selected host.
4.  Test the production build locally.
5.  Deploy early and validate the public URL.
6.  Test the globe on the deployment host, not only localhost.
7.  Check texture and geographic data file sizes.
8.  Confirm source links, media credits, and API terms.
9.  Keep a known-good deployment before adding experimental features.

------------------------------------------------------------------------

## 17. AI Coding Agent Operating Instructions

Use the following as the primary instruction block when asking an AI
coding agent to implement the project.

### Role

You are a senior frontend engineer and technical lead implementing
WorldSphere, a premium interactive 3D world explorer for a student
hackathon. Follow `PROJECT_REQUIREMENTS.md` and this implementation
guide as the source of truth.

### Mandatory behavior

1.  Inspect the existing repository before modifying it.
2.  Summarize the existing architecture and identify any baseline
    errors.
3.  Implement one phase at a time.
4.  Before coding a phase, state the files to be created/modified and
    the acceptance criteria being addressed.
5.  Preserve working features and existing user work.
6.  Use TypeScript and reusable components.
7.  Keep country identity consistent using canonical ISO alpha-3 codes.
8.  Separate API adapters, domain models, and UI components.
9.  Use real, validated data and source attribution. Never fabricate
    statistics, source URLs, images, or test results.
10. Never leave a visible control that does nothing. If a feature is not
    implemented yet, hide it or mark it clearly as unavailable.
11. Handle loading, empty, error, missing-data, and unavailable-WebGL
    states.
12. Avoid giant components, duplicate country records, arbitrary
    timeouts, and unnecessary dependencies.
13. Do not replace the whole application to implement one feature.
14. Run type checks, lint, tests, and build commands that exist in the
    repository.
15. Fix regressions before proceeding to the next phase.
16. Update `IMPLEMENTATION_STATUS.md` after each milestone.
17. Report what changed, what was tested, the test results, known
    limitations, and the next milestone.
18. Ask before destructive operations or changes that would discard
    existing work.

### Phase order

-   Phase 1: app shell and globe proof of concept.
-   Phase 2: canonical country registry and data adapters.
-   Phase 3: country workspace.
-   Phase 4: comparison studio.
-   Phase 5: geographic/statistical layers.
-   Phase 6: discovery and rankings.
-   Phase 7: quizzes.
-   Phase 8: saved items and virtual tours.
-   Phase 9: local time.
-   Phase 10: hardening, accessibility, performance, and deployment.

Do not start the advanced AI guide until these phases are stable.

### Definition of done for every phase

A phase is complete only when: - Its acceptance criteria are met. - The
app still runs. - Type checks/build/lint/tests have been run where
configured. - New interactions are functional. - Errors and missing-data
states are handled. - No known critical regression remains. - The status
document records the result and remaining issues.

------------------------------------------------------------------------

## 18. First Prompt to Give the Coding Agent

> Read `PROJECT_REQUIREMENTS.md` and `IMPLEMENTATION_GUIDE.md`
> completely before making changes. Inspect the repository and run the
> current application. Do not attempt to build every feature at once.
>
> Begin with Phase 1 only: establish or preserve the app shell,
> implement the cinematic visual foundation, and build a working
> realistic 3D globe proof of concept with rotation, zoom, reset,
> country boundaries, hover feedback, and reliable country selection for
> a representative test set. Use a canonical ISO alpha-3 country
> registry so the search and globe interaction can share the same
> identity system.
>
> Verify the library and geographic data choices before committing to
> them. Prioritize accurate country picking, performance, responsive
> behavior, and reduced-motion support over decorative effects. Add
> graceful fallback behavior for unavailable WebGL.
>
> Before coding, report the current repository structure, the planned
> files to change, the globe implementation approach, and the Phase 1
> acceptance tests. Then implement the phase, run the available checks,
> fix errors, and update `IMPLEMENTATION_STATUS.md`. Do not begin Phase
> 2 until Phase 1 is verified. Do not fabricate data, links, or test
> results.

------------------------------------------------------------------------

## 19. Final Engineering Principles

-   Validate the riskiest technology first: 3D country picking.
-   Keep the product modular and country identity consistent.
-   Build a working end-to-end slice before expanding the feature list.
-   Use documented data sources and honor licensing requirements.
-   Prefer correct, transparent information over artificial
    completeness.
-   Keep the demo stable and deployable throughout development.
-   Add advanced AI only after the underlying data and core experience
    are reliable.
