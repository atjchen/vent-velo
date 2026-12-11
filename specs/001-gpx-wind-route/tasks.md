# Tasks: Optimisation GPX selon le vent

**Input**: Design documents from `/specs/001-gpx-wind-route/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Vitest is required by the constitution and plan for pure calculation, parser and adapter coverage.

**Organization**: Tasks are grouped by user story to preserve independently testable increments.

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Initialize the Vite, React and TypeScript project at the repository root
- [x] T002 Install Leaflet and the test dependencies in `package.json`
- [x] T003 Configure strict TypeScript compiler settings in `tsconfig.app.json` and `tsconfig.node.json`
- [x] T004 [P] Configure Vitest with browser-compatible test settings in `vite.config.ts`
- [x] T005 [P] Create the planned source directories in `src/domain/gpx/`, `src/domain/route/`, `src/domain/wind/`, `src/services/open-meteo/`, `src/components/` and `tests/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared domain types and I/O boundaries required by every user story

- [x] T006 Implement shared geographic types in `src/domain/types.ts`, including `GeoPoint.latitude` and `GeoPoint.longitude` constraints from `data-model.md`
- [x] T007 Implement common geometry utilities in `src/domain/route/geometry.ts` for distance, bearing and 360-degree normalization
- [x] T008 [P] Add Vitest fixtures for a valid closed loop, an open loop and invalid coordinates in `tests/fixtures/gpx.ts`
- [x] T009 [P] Implement the typed Open-Meteo response and error types in `src/services/open-meteo/types.ts`
- [x] T010 Implement a pure color and legend category mapping for headwind, tailwind and crosswind in `src/domain/wind/categories.ts`

**Checkpoint**: Foundation ready; independent user story implementation can begin

---

## Phase 3: User Story 1 - Importer une boucle et choisir le jour (Priority: P1) 🎯 MVP

**Goal**: Let a cyclist import a valid GPX loop, select a day and display the complete route

**Independent Test**: Import a valid closed GPX fixture, select a future date and verify loop display,
day state and recoverable invalid-file behavior

### Tests for User Story 1

- [x] T011 [P] [US1] Add GPX parser contract tests for `<trk>`, `<rte>`, missing coordinates and open loops in `tests/domain/gpx.test.ts`
- [x] T012 [P] [US1] Add route closure tests for the 250 m `GpxLoop.closed` rule and minimum point count in `tests/domain/gpx.test.ts`
- [x] T013 [P] [US1] Add UI integration tests for file import, date selection and invalid input in `tests/components/import.test.tsx`

### Implementation for User Story 1

- [x] T014 [US1] Implement pure GPX parsing and validation for `GpxLoop.name`, `GpxLoop.points`, `GpxLoop.closed` and `GpxLoop.distanceMeters` in `src/domain/gpx/parse-gpx.ts`, with constraints from `data-model.md`
- [x] T015 [P] [US1] Implement the file selection and GPX text input component in `src/components/import/GpxImport.tsx`
- [x] T016 [P] [US1] Implement the mobile-first date selection component in `src/components/import/DateSelector.tsx`
- [x] T017 [US1] Implement browser GPX file reading and active-state reset in `src/services/gpx/import-gpx.ts`
- [x] T018 [US1] Implement a Leaflet map shell that fits `GpxLoop.points` to the viewport in `src/components/map/RouteMap.tsx`
- [x] T019 [US1] Render the full imported loop on the Leaflet map and preserve loop and date state in `src/App.tsx`
- [x] T020 [US1] Add loading, invalid-GPX and data-unavailable feedback in `src/components/Feedback.tsx`

**Checkpoint**: User Story 1 imports a valid loop, selects a day and handles common invalid input independently

---

## Phase 4: User Story 2 - Obtenir le sens et l'heure optimaux (Priority: P1)

**Goal**: Compare both directions and hourly departures, then rank options by headwind first and tailwind on return

**Independent Test**: Use known wind and route fixtures to verify forward/reverse ranking, hourly ranking
and the no-meaningful-advantage state

### Tests for User Story 2

- [x] T021 [P] [US2] Add Open-Meteo adapter contract tests in `tests/services/open-meteo.test.ts`, covering the parameters and response mapping in `contracts/open-meteo.md`
- [x] T022 [P] [US2] Add pure wind vector tests for origin/destination conversion and relative wind categories in `tests/domain/wind.test.ts`
- [x] T023 [P] [US2] Add recommendation ranking tests for forward/reverse, hourly options and low confidence in `tests/domain/recommendation.test.ts`

### Implementation for User Story 2

- [x] T024 [US2] Implement sampled route and `RouteSegment` generation with `distanceMeters`, `bearingDegrees` and `phase` constraints from `data-model.md` in `src/domain/route/sample-route.ts`
- [x] T025 [US2] Implement the Open-Meteo adapter from `contracts/open-meteo.md` in `src/services/open-meteo/fetch-route-wind.ts`
- [x] T026 [US2] Implement pure wind calculations for `WindSample` fields and `RelativeWind.category` in `src/domain/wind/calculate-wind.ts`, applying the canonical thresholds in `data-model.md`
- [x] T027 [US2] Implement forward/reverse and hourly recommendation ranking for `DepartureRecommendation` in `src/domain/wind/rank-recommendations.ts`, preserving `direction`, `departureHour`, `score`, `outwardHeadwindScore`, `returnTailwindScore`, `segments` and `confidence` constraints from `data-model.md`
- [x] T028 [US2] Implement the recommendation list and primary recommendation UI in `src/components/recommendation/RecommendationPanel.tsx`
- [x] T029 [US2] Wire GPX loop and selected date state to the Open-Meteo and ranking flow in `src/App.tsx`
- [x] T030 [US2] Handle missing forecast fields, unavailable forecast coverage and low-confidence recommendations in `src/components/recommendation/RecommendationPanel.tsx`

**Checkpoint**: User Story 2 produces and explains a ranked, route-aware recommendation independently

---

## Phase 5: User Story 3 - Lire la trace colorée sur la carte (Priority: P2)

**Goal**: Render accessible colored route segments and explain wind conditions to mobile users

**Independent Test**: Render representative headwind, tailwind and crosswind segments and verify
distinct styles, legend text and route shape on a mobile viewport

### Tests for User Story 3

- [x] T031 [P] [US3] Add segment rendering tests for category styles and legend labels in `tests/components/route-map.test.tsx`
- [x] T032 [P] [US3] Add accessibility checks for the map region, legend and controls in `tests/components/route-accessibility.test.tsx`

### Implementation for User Story 3

- [x] T033 [US3] Extend `src/components/map/RouteMap.tsx` to render separate Leaflet polylines from `RouteSegment` and `RelativeWind.category`
- [x] T034 [US3] Add distinct, high-contrast segment styles and non-color labels for headwind, tailwind and crosswind in `src/components/map/segmentStyles.ts`
- [x] T035 [US3] Implement the mobile legend and recommendation selection control in `src/components/map/WindLegend.tsx`
- [x] T036 [US3] Preserve the selected loop and date while changing viewport orientation or map width in `src/components/map/RouteMap.tsx`
- [x] T037 [US3] Add concise segment details so users can inspect each route condition without relying on color in `src/components/map/RouteMap.tsx`

**Checkpoint**: All user stories are independently functional and the selected recommendation is visually understandable

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Mobile quality, reliability and constitution validation

- [x] T038 [P] Add project scripts for `test`, `typecheck`, `lint` and `build` in `package.json`
- [x] T039 [P] Improve mobile responsive layout, touch targets and visible keyboard focus in `src/styles/`
- [x] T040 [P] Add loading and retry handling across import and forecast calls in `src/App.tsx`
- [x] T041 Run the quickstart validation and address failures in `specs/001-gpx-wind-route/quickstart.md`
- [x] T042 Run strict TypeScript checking and Vitest coverage, then repair failures at affected source paths
- [x] T043 Run the Vite production build and document the verified command outcomes in `specs/001-gpx-wind-route/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup (Phase 1) has no dependencies and starts immediately
- Foundational (Phase 2) depends on Setup and blocks all user stories
- User Stories 1 and 2 both depend on the shared foundation
- User Story 3 depends on the route-map shell and recommendation segment model, but is independently testable
- Polish depends on all desired user-story phases

### User Story Dependencies

- User Story 1: No dependency on User Stories 2 or 3
- User Story 2: Uses foundational route/wind types and User Story 1 loop state
- User Story 3: Uses User Story 1 map state and User Story 2 segment categories

### Within Each User Story

- Tests are written before implementation and must fail before the implementation task
- Pure domain models precede I/O adapters and UI integration
- Core implementation precedes story integration
- Each checkpoint validates the story independently

---

## Parallel Execution Examples

### User Story 1

```text
T011, T012 and T013 can run in parallel
T015 and T016 can run in parallel after T006-T010
T018 can run independently of T017 after route types exist
```

### User Story 2

```text
T021, T022 and T023 can run in parallel
T024 and T025 can run in parallel after T006-T007
T026 and T027 can run after T022-T024
```

### User Story 3

```text
T031 and T032 can run in parallel
T034 and T035 can run in parallel after T033
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Complete Phases 1 and 2
2. Complete User Story 1
3. Validate the import, date selection and route display independently
4. Stop as a demonstrable import-and-map MVP before recommendation work

### Incremental Delivery

1. Establish setup and foundation
2. Deliver User Story 1 as the import/map MVP
3. Add User Story 2 for wind recommendations
4. Add User Story 3 for colored segments and map accessibility
5. Finish cross-cutting polish

### Parallel Team Strategy

1. Complete Setup and Foundational work together
2. Assign User Story 1 to the import/map path
3. Assign User Story 2 to the forecast/ranking path
4. Add User Story 3 after the shared segment model is available

---

## Notes

- `[P]` tasks touch different files and have no dependency on unfinished task outputs
- `[US1]`, `[US2]` and `[US3]` labels map implementation to the specification stories
- Every task has an exact file path or repository-level action
- Vitest and strict type checking are required by the constitution
- Use `npm test`, `npm run typecheck` and `npm run build` only after setup scripts exist
