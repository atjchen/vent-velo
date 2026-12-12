# Implementation Plan: Conditions météo sur le parcours

**Branch**: `feature-condition-meteo` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-condition-meteo/spec.md`

## Summary

Afficher sur la carte, au point de départ de la boucle, un indicateur unique : température (°C) et
condition du ciel (soleil, nuageux, pluie) pour l'heure de départ de la recommandation sélectionnée.
Approche : une seconde requête Open-Meteo à un seul point (`temperature_2m`, `weather_code`), une
fonction pure qui classe le code WMO en trois catégories, une fonction pure qui choisit l'heure, un
marqueur Leaflet et une légende.

## Technical Context

**Language/Version**: TypeScript strict (existant)

**Primary Dependencies**: React, Leaflet, Open-Meteo Forecast API, Vitest (tous existants, aucun ajout)

**Storage**: Mémoire de session du navigateur uniquement

**Testing**: Vitest — tests unitaires des fonctions pures, de l'adaptateur Open-Meteo (fetch simulé) et du rendu de la légende

**Target Platform**: Navigateurs mobiles et bureau modernes

**Project Type**: Application web frontend uniquement

**Performance Goals**: Mise à jour de l'indicateur au changement de recommandation < 1 s (SC-003) : aucun nouvel appel réseau, simple lecture des données déjà chargées

**Constraints**: Pas de backend ; la requête météo du départ ne doit pas bloquer l'affichage du vent ; échec météo non bloquant

**Scale/Scope**: 1 point, 24 valeurs horaires par jour

## Constitution Check

*GATE: passé avant la recherche, revérifié après la conception.*

| Principe | Statut | Justification |
| --- | --- | --- |
| I. TypeScript strict | OK | Types explicites `SkyCondition`, `StartWeather`; validation de la réponse externe sans `any` |
| II. Calculs en fonctions pures testées | OK | `classifyWeatherCode` et `pickWeatherAtHour` purs, testés (normal, limites, invalide) |
| III. Interface mobile d'abord | OK | Marqueur compact (icône + température), cible non interactive, légende repliable sur petit écran comme la légende du vent |
| IV. Frontend uniquement | OK | Même API publique Open-Meteo depuis le navigateur ; aucun backend |
| V. Tests reproductibles | OK | Tests Vitest + `npm run typecheck` + `npm run lint` |

Aucune violation : section Complexity Tracking non nécessaire.

## Project Structure

### Documentation (this feature)

```text
specs/002-condition-meteo/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── open-meteo-weather.md
└── tasks.md             # créé par /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── domain/
│   ├── types.ts                         # + SkyCondition, StartWeather
│   └── weather/
│       └── classify-weather.ts          # classifyWeatherCode, pickWeatherAtHour (purs)
├── services/open-meteo/
│   ├── types.ts                         # + StartWeatherForecast
│   └── fetch-start-weather.ts           # requête 1 point
├── components/map/
│   ├── RouteMap.tsx                     # + prop startWeather, marqueur au départ
│   └── WeatherLegend.tsx                # légende des 3 conditions
└── App.tsx                              # chargement météo départ + sélection de l'heure
tests/
├── domain/weather.test.ts
├── services/open-meteo-weather.test.ts
└── components/weather-legend.test.tsx
```

**Structure Decision**: structure existante du projet, ajout d'un module `domain/weather` et d'un adaptateur
frère de `fetch-route-wind.ts`.
