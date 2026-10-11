# Project Requirements Document

## Project: WorldSphere --- Interactive 3D World Explorer

**Document type:** Product and functional requirements\
**Status:** Updated specification — hybrid country-data architecture\
**Revision:** v2, updated 11 October 2026\
**Audience:** Student hackathon team, AI coding agents, reviewers, and
testers

------------------------------------------------------------------------

## 1. Product Overview

WorldSphere is a cinematic, premium, interactive 3D world-exploration
platform. Users explore a realistic Earth, select countries, and access
concise but useful country information covering geography, economy,
government, culture, cuisine, cities, and tourist attractions. The
experience combines educational information, geographic visualization,
cultural discovery, and interactive learning.

The globe is the primary navigation interface, not a decorative
background. Country selection must connect consistently to the country
profile, comparison tools, data layers, discovery features, quizzes,
saved collections, and virtual tours.

### 1.1 Product vision

Make the world explorable through one cohesive digital experience:
visually engaging, informative, source-aware, responsive, and easy to
use.

### 1.2 Primary goals

1.  Provide an interactive, realistic 3D Earth with reliable country
    selection.
2.  Present structured, source-attributed country information.
3.  Make geographic and economic indicators explorable through visual
    layers and comparisons.
4.  Encourage cultural and destination discovery.
5.  Include interactive learning through quizzes and rankings.
6.  Provide saved countries and virtual-tour lists.
7.  Keep the codebase modular so advanced AI features can be added later
    without rewriting the foundation.

### 1.3 Out of scope for the first release

-   AI conversational guide and personalized AI recommendations.
-   User accounts, social profiles, and cloud synchronization.
-   Paid subscriptions or commerce.
-   Claims that all information is live or perfectly current.
-   Exhaustive editorial coverage of every country, city, food, and
    attraction.
-   Custom-built geographic rendering systems when a reliable library
    can provide the required behavior.

These may be considered after the core platform is stable.

------------------------------------------------------------------------

## 2. Target Users and Use Cases

### 2.1 Target users

-   Students learning geography, world affairs, and culture.
-   Curious users exploring countries and global statistics.
-   Travelers researching destinations and landmarks.
-   Educators demonstrating geographic and demographic concepts.

### 2.2 Primary user journeys

**Journey A --- Explore a country** 1. User opens the immersive globe
homepage. 2. User rotates or zooms the Earth, or searches for a country.
3. User selects a country. 4. The globe highlights the country and
transitions to a country workspace. 5. User reviews the overview and
opens sections such as geography, economy, culture, or destinations. 6.
User opens a credible external source for deeper reading.

**Journey B --- Compare countries** 1. User opens Compare. 2. User
selects two or three countries. 3. The application displays comparable
metrics, units, source years, and charts. 4. Missing or non-comparable
values are clearly indicated.

**Journey C --- Explore a data layer** 1. User selects a geographic or
statistical layer. 2. The globe applies a legend-backed visual encoding.
3. Hover, tap, or keyboard focus reveals the country and its value. 4.
The user can return to the default globe state.

**Journey D --- Discover culture** 1. User filters or browses cuisine,
landmarks, natural wonders, cities, or festivals. 2. User opens an item
card. 3. The detail view provides a short description, country
association, image credit/source where available, and a working
further-reading link.

**Journey E --- Learn** 1. User selects a quiz category and difficulty.
2. The user answers questions. 3. The application shows feedback, score,
and explanations. 4. The user can retry or begin another quiz.

**Journey F --- Save and plan** 1. User saves a country or destination.
2. Saved items persist locally between sessions. 3. User creates or
edits a virtual-tour list. 4. User can open saved items from the
collection.

------------------------------------------------------------------------

## 3. Product and Design Direction

### 3.1 Visual direction

-   **Style:** Cinematic and premium.
-   **Globe:** Realistic Earth with satellite-style textures.
-   **Layout:** Immersive globe homepage plus a structured country
    workspace.
-   **Mood:** Dark, restrained, atmospheric, data-rich, and polished.

### 3.2 Design tokens

Suggested initial tokens; use a centralized theme rather than scattered
literal values.

  Token          Value                      Use
  -------------- -------------------------- ---------------------------------------
  Space black    `#070B14`                  Main background
  Deep navy      `#101B2C`                  Panels and secondary surfaces
  Glacier cyan   `#55D6E8`                  Active states, selection, key accents
  Cloud white    `#E8EEF7`                  Main text
  Muted slate    `#94A3B8`                  Secondary text
  Border         `rgba(148,163,184,0.18)`   Fine dividers and panel borders
  Success        `#4ADE80`                  Success feedback only
  Warning        `#FBBF24`                  Warnings and stale-data notices
  Error          `#F87171`                  Error feedback

### 3.3 Typography and components

-   Use a clean UI sans-serif such as Inter or a comparable system font.
-   Use clear heading hierarchy and readable body sizes.
-   Use translucent navy panels and restrained blur where it does not
    impair readability.
-   Use thin borders, consistent corner radii, and subtle shadows.
-   Reserve glow effects for selected countries, active controls, and a
    small number of key states.
-   Use high-quality destination photography with correct
    licensing/attribution.
-   Avoid excessive neon, oversized glass panels, unnecessary gradients,
    and motion for decoration alone.

### 3.4 Motion and accessibility

-   Idle globe rotation should be slow and pause during interaction.
-   Country selection should use a smooth but short camera transition.
-   Respect `prefers-reduced-motion`.
-   Do not rely on hover alone; all important interactions must work
    with click/tap and keyboard focus.
-   Maintain readable contrast, visible focus indicators, semantic
    headings, and accessible labels.
-   Provide a non-globe way to find/select countries, including search
    and country lists.

------------------------------------------------------------------------

## 4. Information Architecture and Screens

### 4.1 Global navigation

Primary navigation should include: - Explore - Compare - Discover -
Learn - Saved

The logo/product name returns to the globe homepage. Navigation must
work on desktop, tablet, and mobile.

### 4.2 Screen A --- Immersive globe homepage

Required elements: - Full-screen or near-full-screen 3D globe. -
Brand/product mark. - Compact top navigation. - Prominent search field
with suggestions. - Globe controls: zoom in/out, reset view, auto-rotate
toggle, layer selector, and fullscreen if supported. - Hovered-country
name and selected-country feedback. - Bottom or side discovery strip
containing featured countries, random country, popular destinations, and
quiz entry points. - Loading state while globe resources load. -
Fallback state if WebGL or the globe library is unavailable.

Behavior: - Idle globe rotation must not interfere with manual
control. - Search results must be keyboard navigable. - Selecting a
result and clicking a country must resolve to the same canonical country
record. - A country click must highlight its boundaries and open the
country workspace or country route. - Provide a clear return-to-globe
action.

### 4.3 Screen B --- Country workspace

Required sections: 1. Country hero 2. Quick statistics 3. Overview 4.
Geography and climate 5. Economy 6. Government and political structure
7. Cities 8. Cuisine 9. Culture and festivals 10. Tourist attractions
and natural wonders 11. Interesting facts 12. Sources and further
reading

Country hero: - Country name, flag, region/continent, short
introduction, and country code. - Actions: Explore on globe, Compare,
Save, and Read more. - Compact location map or globe inset where
practical.

Quick statistics may include: - Capital - Population - Area - Currency -
Languages - GDP / GDP per capita when sourced

Requirements: - Units must be explicit. - Statistics must show a source
year or update date when available. - Missing values must display a
clear "Data unavailable" or be omitted according to field importance;
never fabricate values. - Use a clear distinction between official,
statistical, encyclopedic, and curated content. - External links must
open the correct destination and should not be invented. - Country page
should be directly addressable by stable country code,
e.g. `/country/IND`.

### 4.4 Screen C --- Comparison studio

Requirements: - Compare two countries initially; support up to three
when layout remains readable. - Country selection through
search/autocomplete. - Metrics may include population, area, GDP, GDP
per capita, life expectancy, languages, and other data when a consistent
source exists. - Each metric must show unit, source, and reference year
where available. - Charts must label axes, series, and units. - Missing
data must be handled explicitly. - Do not compare values from different
years without clearly indicating the dates. - Provide remove/replace
country controls and a reset action.

### 4.5 Screen D --- Geographic data layers

Initial layers: - Population (or population density only if the required
data exists and is correctly defined). - Economic indicator such as GDP
or GDP per capita. - Terrain/geography layer when a suitable dataset is
available. - Climate layer only after an appropriate data source and
legend are established.

Requirements: - Every layer has a title, description, legend, units, and
source/date. - Use color scales with adequate contrast and a clear
missing-data state. - A user must be able to turn a layer off and return
to the default Earth appearance. - Country hover/click shows the country
and the selected indicator value. - Do not use a misleading color scale
or imply exactness where the data is approximate.

### 4.6 Screen E --- Culture and destination discovery

Categories: - Cities - Cuisine and traditional dishes - Landmarks -
Natural wonders - Festivals and traditions - General country discovery

Each card should contain: - Title - Country - Short description - Image
where available - Image credit/source where required - Further-reading
or official destination link when available

Requirements: - Search/filter by country and category. - Cards should
have consistent image ratios and graceful fallbacks. - Content should
not imply that one dish or tradition represents an entire country. - Do
not use unlicensed image URLs or invent source links.

### 4.7 Screen F --- Rankings and interesting facts

Examples: - Largest/smallest countries by area. - Most/least populous
countries. - Highest mountains or other geography rankings when data is
sourced. - Economic rankings when the metric and year are clear.

Requirements: - State ranking metric, unit, source, and year. - Clarify
whether rankings are by sovereign state, territory, or another defined
group. - Allow a user to open a country from a ranking.

### 4.8 Screen G --- Learning center and quizzes

Initial quiz types: - Country/flag identification. - Capital cities. -
Country outline or map identification when reliable data is available. -
Landmark identification when media and attribution are available. -
Geography facts.

Requirements: - Difficulty levels. - Question progress. - Immediate
answer feedback and a short explanation. - Final score and retry. -
Questions must be based on verified internal data or curated question
sets. - Do not create factual questions from unverified generated text
at runtime.

### 4.9 Screen H --- Saved countries and virtual tours

Requirements: - Save/unsave country and destination items. - Persist
saved items locally. - Allow users to create, rename, reorder, and
delete tour lists. - Tour entries should link to country or destination
pages. - Handle empty states and invalid/deleted items. - Clearly
explain that local-only data is tied to the current browser/device.

### 4.10 Local time

-   Display local time for selected countries or cities only when a
    valid time-zone identifier is available.
-   Use a reliable time-zone implementation; do not calculate time by
    fixed UTC offsets.
-   Account for daylight-saving changes where applicable.
-   Label the city/time zone used for countries with multiple time
    zones.

------------------------------------------------------------------------

## 5. Functional Requirements

### FR-01 --- Country identity

Every country represented in the application must use a canonical
identifier. Use ISO 3166-1 alpha-3 codes where appropriate. Do not use
display names as database keys.

### FR-02 --- Globe navigation

Users can rotate, zoom, reset, and select countries. Interactions must
work on desktop and touch devices.

### FR-03 --- Country hit detection

Country polygons must resolve to the correct canonical country
identifier. Test island nations, multipart polygons, and countries near
the antimeridian.

### FR-04 --- Search

Search supports country names and aliases; capital, landmark, dish, or
other searches may be enabled as the relevant dataset becomes available.
Results must be keyboard accessible.

### FR-05 --- Country profile

Selecting a country opens the matching profile and displays structured
fields, source links, and missing-data states.

### FR-06 --- External sources

Wikipedia and other source links must be derived from validated records
or a reliable source API. Never construct arbitrary URLs from untrusted
display text.

### FR-07 --- Comparison

Users can select two or three countries and compare only metrics with
clear definitions and units.

### FR-08 --- Data layers

Users can activate/deactivate available geographic or statistical layers
with legends and source information.

### FR-09 --- Discovery

Users can browse, search, and filter curated country, cuisine, landmark,
and destination content.

### FR-10 --- Rankings

Users can inspect rankings with source, year, and metric definitions.

### FR-11 --- Quiz

Users can complete quizzes, receive feedback, and view scores.

### FR-12 --- Persistence

Saved countries, destinations, and tours persist locally and can be
edited or removed.

### FR-13 --- Responsive behavior

All key screens work at desktop, tablet, and mobile widths. Touch
interactions must not depend on hover.

### FR-14 --- Resilience

API failure, missing values, slow loading, empty search results,
unavailable WebGL, and broken images must be handled gracefully.

### FR-15 --- Data transparency

Show source and date/reference year for time-sensitive or statistical
facts whenever available.

------------------------------------------------------------------------

## 6. Data Model and Source Strategy

### 6.1 Core country record

Suggested conceptual type:

``` ts
type CountryRecord = {
  code: string;                 // ISO alpha-3 canonical key
  name: string;
  officialName?: string;
  aliases?: string[];
  capital?: string[];
  region?: string;
  subregion?: string;
  population?: number;
  populationYear?: number;
  areaKm2?: number;
  currencies?: { code: string; name?: string; symbol?: string }[];
  languages?: string[];
  flagUrl?: string;
  coordinates?: { lat: number; lon: number };
  wikiUrl?: string;
  sources: SourceReference[];
};

type SourceReference = {
  label: string;
  url: string;
  publisher?: string;
  accessedAt?: string;
  publicationYear?: number;
  license?: string;
};
```

Extend the schema through separate modules for economy, government,
geography, climate, cities, cuisine, attractions, and historical
indicators. Do not force every field into one giant object.

### 6.2 Source guidance

-   Country metadata: REST Countries or a validated local snapshot.
-   Population and economic indicators: World Bank API or other
    documented statistical sources.
-   Encyclopedic text and media: Wikimedia/Wikipedia APIs with proper
    attribution and licensing compliance.
-   Geography: GeoJSON/TopoJSON boundaries from a reputable dataset with
    its license recorded.
-   Climate/terrain: dedicated documented datasets; add these layers
    only when a usable source and clear legend are available.
-   Time zones: a maintained time-zone database/library.
-   Culture and destinations: curated entries with trustworthy
    references; official tourism resources may supplement encyclopedic
    sources.

### 6.3 Source and freshness rules

-   Record source URLs and reference years for statistics.
-   Do not label a value "live" unless it is actually refreshed in real
    time.
-   Cache data where sensible and respect provider rate limits and
    terms.
-   Avoid scraping websites when an official API or permitted data
    source exists.
-   Include attribution required by each data or media license.
-   Handle API schema changes and provider outages with local fallbacks
    where appropriate.


## 6.4 Required Hybrid Data Architecture

WorldSphere must use a **hybrid data model**. Do not hardcode all country content into UI components, and do not make the entire application dependent on live Wikipedia requests.

### A. Local structured dataset — core application data

Maintain a validated, version-controlled local dataset for the fields needed to make the application immediately usable and consistent. It should include, where available:

- ISO 3166-1 alpha-3 country code, canonical display name, aliases, flag, capital, region/continent, languages, currencies, and area.
- Stable identifiers and the country metadata required for search, routing, globe selection, saved items, and comparisons.
- A small, clearly labeled fallback overview for the countries included in the initial release.
- Source references and last-reviewed or reference-year metadata for values that can change.

Store data in typed JSON or equivalent structured files, not in React component markup. Keep the dataset modular so that country metadata, statistical indicators, destinations, cuisine, and quiz content can be maintained independently.

### B. Statistical providers — structured numerical indicators

Use documented statistical datasets or APIs for values used in charts, comparisons, rankings, and data layers. Prefer the World Bank API for supported population and economic indicators. Each indicator record must retain:

- Indicator identifier and display label.
- Numeric value and unit.
- Country ISO code.
- Reference year or period.
- Source/provider and source URL.
- Missing-data status where a value is unavailable.

Do not parse numerical values out of Wikipedia prose for comparisons or rankings. Do not present different years, units, definitions, or methodologies as directly comparable without explaining the limitation.

### C. Wikipedia REST API — encyclopedic descriptions

Use the Wikipedia REST API for article summaries and links to deeper reading. Treat Wikipedia content as an optional enrichment layer, not the source of truth for all fields.

- Resolve country names to canonical article titles using validated mappings or a proper lookup step; do not assume the display name is always the article title.
- Request only the fields needed, such as summary extract, article URL, and thumbnail metadata when available.
- Display a clear link to the source article.
- Treat returned text and URLs as external data: validate and safely render them.
- If a summary is missing, unavailable, or unsuitable, show the local fallback summary and a source link when one is known.

### D. Wikimedia Commons API — media

Use Wikimedia Commons API for relevant images when appropriate. Preserve the media page/source URL, creator/author where available, license, and attribution requirements. Do not assume every image is freely reusable merely because it appears on Wikimedia. Provide an image fallback when no suitable media is returned.

### E. Source hierarchy and responsibilities

Use each source for the job it is best suited to:

1. Local validated dataset: essential metadata, identity, fallback content, and predictable initial rendering.
2. Statistical API/dataset: population, GDP, GDP per capita, and other numerical indicators.
3. Wikipedia REST API: concise encyclopedic summaries and article links.
4. Wikimedia Commons API: images and media metadata.
5. Curated records and credible references: cuisine, festivals, attractions, cities, and other discovery content where API coverage is incomplete.
6. GeoJSON/TopoJSON dataset: country geometry, subject to license and topology validation.

### F. Loading, caching, and failure behavior

- Render the globe and core country profile without waiting for Wikipedia or Commons.
- Fetch optional enrichment asynchronously after the country is selected or its profile is opened.
- Cache responses with a bounded freshness policy appropriate to the provider and deployment environment; avoid duplicate requests during navigation.
- Use server-side fetching or a centralized data-service layer where it improves caching and avoids exposing credentials. Never put secret credentials in client-side code.
- Handle timeouts, HTTP errors, rate limits, malformed responses, missing thumbnails, redirects, and provider outages.
- On provider failure, preserve the country profile and show local fallback data plus a non-blocking status where useful.
- Never fabricate values to fill missing fields. Display “Not available” or omit the field, and retain source/year information for any value shown.
- Follow each provider's API terms, attribution rules, licensing, and rate limits. Do not scrape article pages when documented APIs are available.

### G. Acceptance criteria for the hybrid architecture

1. A country profile can render its core fields while external APIs are unavailable.
2. All country-related features resolve through the same canonical ISO alpha-3 identifier.
3. Wikipedia summary content is supplementary and links back to the article.
4. Media attribution/license metadata is retained and displayed where required.
5. Statistical charts, comparisons, rankings, and data layers use normalized numeric records with units and reference years.
6. API responses are validated and mapped into internal types before reaching UI components.
7. Loading, empty, missing-data, and provider-error states are tested.
8. No API key or other secret is exposed in browser bundles.
9. Cache behavior avoids unnecessary repeated calls and respects provider constraints.

------------------------------------------------------------------------

## 7. Non-Functional Requirements

### Performance

-   Load the globe and essential navigation before nonessential content.
-   Lazy-load heavy sections, charts, and media.
-   Avoid re-rendering the 3D scene on unrelated UI state changes.
-   Compress and appropriately size textures and images.
-   Target responsive interaction on a typical student laptop; measure
    performance rather than promising a fixed frame rate across all
    devices.

### Reliability

-   The app must not crash when an optional API fails.
-   Use loading, empty, success, and error states.
-   Validate external API responses at boundaries.
-   Avoid hard-coded secrets in frontend bundles.

### Accessibility

-   Keyboard-accessible navigation, search, dialogs, controls, and
    cards.
-   Visible focus states and meaningful labels.
-   Adequate text contrast and semantic structure.
-   Reduced-motion support.
-   Do not make the globe the only way to select a country.

### Security and privacy

-   Do not request personal information unless required by a future
    feature.
-   Local saved data must be treated as user-controlled and
    non-sensitive.
-   Any secret API credentials must be stored server-side in environment
    variables.
-   Sanitize and validate API data before rendering.
-   External links should use safe link behavior.

### Maintainability

-   Use TypeScript types for data and API responses.
-   Separate UI, domain logic, data retrieval, and geographic
    interaction.
-   Keep design tokens centralized.
-   Avoid giant components and duplicated country data.
-   Use Git and meaningful commits.

------------------------------------------------------------------------

## 8. Acceptance Criteria

The first release is acceptable when:

1.  The homepage displays a usable 3D Earth and remains navigable while
    the user rotates or zooms.
2.  At least a representative test set of countries across multiple
    continents can be selected accurately.
3.  Search results and globe selection resolve to the same country
    record.
4.  A selected country opens the correct profile and displays available
    metadata.
5.  Missing fields are handled without fabricated values or broken
    layouts.
6.  Source links open valid, relevant pages.
7.  Country comparison supports at least two countries and labels
    metrics, units, and reference years.
8.  At least one data layer works end-to-end with a legend and data
    source.
9.  Discovery cards display relevant content and have graceful image
    fallbacks.
10. A quiz can be completed, scored, and retried.
11. Saved countries persist after a reload in the same browser.
12. A virtual-tour list can be created, edited, reordered, and deleted.
13. Navigation and primary interactions work on mobile and desktop.
14. Loading, API failure, no-result, and unavailable-WebGL states are
    handled.
15. There are no known critical runtime errors in the core demo flow.

------------------------------------------------------------------------

## 9. Testing Matrix

Test at minimum: - Large countries, small countries, island nations, and
multipart territories. - Countries with multiple capitals, multiple
currencies, or multiple time zones when represented by the data
source. - Missing GDP, population, language, or image values. - Slow API
responses and API errors. - Empty and ambiguous search queries. -
Keyboard-only navigation. - Touchscreen globe interaction. -
Reduced-motion preference. - Saved data after page reload. - Mobile,
tablet, and desktop layouts. - Invalid country routes. - Broken external
links and missing media.

------------------------------------------------------------------------

## 10. Suggested Delivery Phases

### Phase 1 --- Foundation

Design tokens, application shell, globe prototype, country boundaries,
canonical registry, and search.

### Phase 2 --- Country experience

Country workspace, quick stats, overview, geography, economy,
government, culture, attractions, and source links.

### Phase 3 --- Exploration tools

Comparison studio, data layers, discovery categories, and rankings.

### Phase 4 --- Learning and personalization

Quizzes, saved countries, collections, virtual tours, and local-time
display.

### Phase 5 --- Hardening

Performance, responsive layout, accessibility, data quality, error
handling, testing, and deployment.

### Later release

AI world guide, source-grounded natural-language search, and
personalized recommendations.

------------------------------------------------------------------------

## 11. Implementation Principles

1.  Build and validate one end-to-end vertical slice before generating
    all pages.
2.  Prototype country picking early; it is a critical technical risk.
3.  Keep one canonical country registry shared across features.
4.  Prefer reliable libraries and documented APIs over custom
    reinvention.
5.  Use real data for visible statistics and clearly label
    illustrative/demo data.
6.  Do not generate fake controls or nonfunctional UI.
7.  Do not mark a feature complete until its acceptance criteria pass.
8.  Keep the application runnable after every milestone.
9.  Deploy an early version and test it in the target browser.
10. Add advanced AI features only after the core platform is stable.
