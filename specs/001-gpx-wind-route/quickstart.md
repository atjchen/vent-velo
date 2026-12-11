# Quickstart Validation

## Prerequisites

- Node.js LTS
- A current mobile or desktop browser
- An internet connection for Open-Meteo forecasts
- One valid closed GPX loop

## Setup

```bash
npm install
npm run dev
```

The development server must serve the application locally without a project backend.

## Validate the Primary Flow

1. Open the application on a narrow mobile viewport.
2. Import a valid closed GPX loop.
3. Verify that the complete loop fits in the visible map area.
4. Select a date with available forecast hours.
5. Wait for the recommendation state to complete.
6. Verify that a direction, departure hour and benefit summary are visible.
7. Verify that route segments use the headwind, tailwind and crosswind legend categories.
8. Change the date and verify that the previous recommendation is replaced.

## Run Automated Validation

```bash
npm run test
npm run typecheck
npm run build
```

Use Vitest to cover:

- GPX track and route parsing
- Open-loop and invalid-coordinate rejection
- Closure tolerance
- Wind origin conversion
- Tailwind/headwind/crosswind thresholds
- Forward/reverse scoring
- Hour ranking
- Missing forecast data handling

## Expected Outcomes

- Valid loops are displayed and fitted to the map within 10 seconds.
- Invalid files produce a recoverable message within 5 seconds.
- The first visible recommendation explains both direction and departure hour.
- Colored segments match the visible legend and remain readable without relying on color alone.
- Changing viewport width or orientation preserves the loop and selected date.
- `test`, `typecheck` and `build` complete without strict-mode or lint errors.

## Validation Status

- Vitest: Passed (16 tests across domain, adapter and component coverage).
- Strict TypeScript: Passed.
- Vite production build: Passed.
