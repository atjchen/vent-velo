<!--
Sync Impact Report:
- Version change: none -> 1.0.0
- Modified principles: none (initial constitution)
- Added sections: Core Principles; Technical Constraints; Development Workflow
- Removed sections: none
- Follow-up TODOs: none
-->
# Vent-Velo Constitution

## Core Principles

### I. TypeScript Strict

The project MUST use TypeScript with strict type checking enabled. Production code MUST NOT
disable type safety through `any`, unsafe assertions, or suppression comments without a
documented rationale and a safer alternative. Types MUST describe data boundaries and invariants,
especially for configuration, calculations, and external input.

Rationale: strict typing prevents invalid states and makes changes safer and easier to validate.

### II. Calculs en fonctions pures testées

Calculation logic MUST be implemented as pure functions whenever possible. A pure function MUST
depend only on explicit inputs and MUST NOT mutate shared state or perform I/O. Calculations MUST
be covered by focused automated tests that verify normal, boundary, and invalid-input cases.

Rationale: pure functions are deterministic, isolate domain behavior, and allow reliable unit
testing without environmental setup.

### III. Interface Mobile d'abord

User-facing layouts and interactions MUST be designed for mobile viewports first, then progressively
enhanced for larger screens. Touch targets, readable content, keyboard operation, and responsive
behavior MUST remain usable across supported devices.

Rationale: a mobile-first baseline ensures the primary experience remains accessible instead of
being treated as a reduced desktop layout.

### IV. Frontend uniquement en v1

Version 1 MUST NOT introduce a backend application, server-side API, database, or remote data
service. The application MUST run entirely in the browser and persist or exchange data only through
client-supported mechanisms. Backend work requires an explicit constitution amendment.

Rationale: keeping v1 frontend-only limits scope and avoids premature infrastructure.

### V. Tests et validation reproductibles

Behavior changes and new calculations MUST include reproducible automated tests. Tests MUST cover
the relevant pure functions and user workflows, and contributors MUST run the smallest applicable
test suite plus build or type-check validation before review.

Rationale: reproducible validation gives the project objective evidence that strict typing,
calculations, and mobile behavior remain intact.

## Technical Constraints

- TypeScript strict mode MUST remain enabled for application and test code.
- Browser APIs and third-party dependencies MUST be introduced only when needed and compatible
  with the mobile-first experience.
- No backend runtime or persistence service MUST be added in v1.
- Pure calculation modules MUST separate domain logic from rendering and browser I/O.

## Development Workflow

- Before implementation, changes to user-visible behavior or calculation rules MUST be described
  and test cases MUST be identified.
- Pull requests and reviews MUST verify the applicable principles, strict type-checking, and
  automated test results.
- Complexity MUST be justified against the v1 scope: the simplest implementation that satisfies
  requirements MUST be preferred.

## Governance

This constitution supersedes conflicting informal project practices. Amendments require a recorded
change, a migration impact review, and updates to any directly affected templates or guidance.
Version identifiers MUST follow semantic versioning:

- MAJOR for incompatible removals or redefinitions of governance or principles.
- MINOR for new principles or materially expanded requirements.
- PATCH for clarifications, wording changes, or other non-semantic refinements.

Every contribution MUST demonstrate compliance during review. Compliance failures MUST be resolved
or explicitly waived with documented rationale before merging.

**Version**: 1.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
