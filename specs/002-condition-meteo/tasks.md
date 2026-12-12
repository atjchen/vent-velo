# Tasks: Conditions météo sur le parcours

**Input**: Design documents from `/specs/002-condition-meteo/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/open-meteo-weather.md

**Tests**: Inclus : la constitution (principe II et V) exige des tests pour les fonctions pures et les comportements nouveaux.

**Organization**: Tâches groupées par user story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: parallélisable (fichiers différents, pas de dépendance)
- **[Story]**: US1 ou US2

## Phase 1: Setup (types partagés)

- [X] T001 Ajouter `SkyCondition` et `StartWeather` (`Entity.field` : `StartWeather.sky`, `StartWeather.temperatureC` de `data-model.md`) dans `src/domain/types.ts`
- [X] T002 Ajouter `StartWeatherHour` (`StartWeatherHour.time`, `StartWeatherHour.temperatureC`, `StartWeatherHour.weatherCode` de `data-model.md`) dans `src/services/open-meteo/types.ts`

---

## Phase 2: Foundational (blocage pour les user stories)

**⚠️ CRITICAL**: les deux user stories dépendent de ces trois briques.

- [X] T003 [P] Implémenter `classifyWeatherCode` selon `research.md` (« Classification du ciel »; code non fini ou inconnu → `undefined`) dans `src/domain/weather/classify-weather.ts`
- [X] T004 [P] Implémenter `fetchStartWeather` selon `contracts/open-meteo-weather.md` (un point, `hourly=temperature_2m,weather_code`, rejet des tableaux manquants ou de longueurs différentes avec `OpenMeteoError`, filtrage par date; contraintes de `StartWeatherHour.*`) dans `src/services/open-meteo/fetch-start-weather.ts`
- [X] T005 [P] Tests de `classifyWeatherCode` (0, 1, 2, 3, 45, 61, 71, 80, 95, code inconnu 999, `NaN`) dans `tests/domain/weather.test.ts`
- [X] T006 [P] Tests de `fetchStartWeather` avec `fetch` simulé (réponse valide, tableaux incohérents, HTTP en erreur, heure d'un autre jour ignorée) dans `tests/services/open-meteo-weather.test.ts`

**Checkpoint**: classification et récupération vérifiées.

---

## Phase 3: User Story 1 - Voir la météo au point de départ (Priority: P1) 🎯 MVP

**Goal**: un indicateur au départ affiche température et condition pour l'heure de la recommandation sélectionnée.

**Independent Test**: importer la boucle, choisir un jour, sélectionner une recommandation ; l'indicateur affiche icône + °C (`quickstart.md` étapes 1–3).

- [X] T007 [US1] Implémenter `pickWeatherAtHour` (pur ; `undefined` si heure absente ou classification impossible ; `StartWeather.sky`, `StartWeather.temperatureC`) dans `src/domain/weather/classify-weather.ts`
- [X] T008 [P] [US1] Tests de `pickWeatherAtHour` (heure trouvée, heure absente, code inconnu) dans `tests/domain/weather.test.ts`
- [X] T009 [P] [US1] Créer `WeatherLegend` (Soleil, Nuageux, Pluie avec icône et libellé, `aria-label`) dans `src/components/map/WeatherLegend.tsx` et le test d'affichage des trois libellés dans `tests/components/weather-legend.test.tsx`
- [X] T010 [US1] Ajouter à `RouteMap` la prop optionnelle `startWeather` (`StartWeather | 'unavailable'`) et un marqueur `divIcon` non interactif au premier point de la trace (icône ☀️/☁️/🌧️, température arrondie, `title` et `aria-label` « Soleil, 12 °C », libellé « Météo indisponible » sinon) dans `src/components/map/RouteMap.tsx` ; ajouter le style dans `src/App.css` sans masquer la trace ni les flèches (FR-009, FR-010) ; afficher `WeatherLegend` sous la carte
- [X] T011 [US1] Dans `src/App.tsx`, charger les heures météo du départ avec `fetchStartWeather` (point `loop.points[0]`, date sélectionnée), puis passer à `RouteMap` `pickWeatherAtHour(hours, selected.departureHour)`

**Checkpoint**: US1 fonctionnelle et testable seule.

---

## Phase 4: User Story 2 - Météo cohérente avec l'heure de départ (Priority: P1)

**Goal**: l'indicateur suit l'heure de la recommandation et le jour choisi, et gère l'indisponibilité.

**Independent Test**: changer de recommandation (autre heure) puis de jour ; l'indicateur change ; réseau coupé → « Météo indisponible » (`quickstart.md` étapes 4–5).

- [X] T012 [US2] Dans `src/App.tsx`, recharger les heures météo à chaque changement de jour ou de boucle avec annulation (`cancelled`) pour ignorer les réponses obsolètes, et passer à l'état `'unavailable'` en cas d'erreur sans modifier le message d'erreur du vent
- [X] T013 [P] [US2] Ajouter dans `tests/domain/weather.test.ts` un cas vérifiant que deux heures différentes donnent deux `StartWeather` différents

---

## Phase 5: Polish

- [X] T014 Lancer `npm run typecheck`, `npm run lint` et `npm test` et corriger les échecs
- [ ] T015 Valider manuellement `specs/002-condition-meteo/quickstart.md` (dont écran ~375 px et réseau coupé)

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → Polish.
- T001 et T002 avant T003, T004 ; T003/T004 avant leurs tests T005/T006.
- T007 avant T008, T011 ; T010 avant T011 ; T011 avant T012.
- US2 s'appuie sur le câblage d'US1 dans `src/App.tsx` (mêmes fichiers, pas de parallélisme T011/T012).

### Parallel Opportunities

- T003, T004, T005, T006 (après T001–T002).
- T008 et T009 en parallèle de T010.
- T013 en parallèle de T012.

## Implementation Strategy

- **MVP** : Phases 1–3 (US1) : l'indicateur au départ pour la recommandation sélectionnée.
- Ensuite US2 (rechargement, annulation, indisponibilité), puis Polish.
