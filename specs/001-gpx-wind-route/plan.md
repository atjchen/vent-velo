# Implementation Plan: Optimisation GPX selon le vent

**Branch**: `001-gpx-wind-route` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-gpx-wind-route/spec.md`

## Summary

Build a frontend-only mobile application that imports a closed GPX loop, requests hourly wind
forecasts for representative route coordinates, compares both traversal directions and hourly
departure times, and renders a colored Leaflet route. TypeScript strict, pure tested wind/route
calculations, React state for the user workflow, and Vitest for domain and contract tests.

## Technical Context

**Language/Version**: TypeScript with strict compiler settings

**Primary Dependencies**: Vite, React, Leaflet, Open-Meteo Forecast API, Vitest

**Storage**: Browser session memory only; no database or backend persistence

**Testing**: Vitest for pure domain functions, GPX parsing contracts and UI integration behavior

**Target Platform**: Modern mobile and desktop browsers

**Project Type**: Single-page frontend web application

**Performance Goals**: Import and display valid loops within 10 seconds; refresh recommendations
within 5 seconds after forecast availability

**Constraints**: Frontend-only v1, hourly forecast resolution, browser CORS access, mobile-first layout

**Scale/Scope**: One local GPX loop and one selected day per active session

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Phase 0 Gates

- **TypeScript strict**: PASS. The plan uses strict types and no backend types in application state.
- **Pure calculations**: PASS. GPX validation, bearings, relative wind and ranking are isolated domain
  functions without I/O.
- **Mobile first**: PASS. The plan makes the map and controls responsive and touch usable first.
- **Frontend-only v1**: PASS. Open-Meteo is the external read-only HTTP service; no application backend
  is planned.
- **Reproducible testing**: PASS. Vitest covers calculation boundaries and representative route fixtures.

### Post-Phase 1 Re-check

The design preserves strict types, isolates pure calculations, and keeps browser I/O in adapters.
No backend, database or server-side route is introduced.

## Project Structure

### Documentation (this feature)

```text
specs/001-gpx-wind-route/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── open-meteo.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── gpx/
│   ├── route/
│   └── wind/
├── services/
│   └── open-meteo/
├── components/
│   ├── map/
│   ├── import/
│   └── recommendation/
├── App.tsx
└── main.tsx

tests/
├── domain/
└── services/
```

**Structure Decision**: Use a single Vite React frontend. Domain modules contain pure GPX, route,
geometry and wind decisions. The Open-Meteo adapter is isolated as I/O. React components orchestrate
the workflow and render Leaflet layers. No backend or server-side source tree is included.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| No violation | The design satisfies every constitution gate | None |
