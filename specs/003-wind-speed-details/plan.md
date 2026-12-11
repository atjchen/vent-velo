# Implementation Plan: Vitesse et rafales du vent au départ

**Branch**: `feature/vitesse-vent` | **Spec**: [spec.md](./spec.md)

## Summary

Étendre la requête Open-Meteo du point de départ (`fetchStartWeather`) avec `wind_speed_10m` et
`wind_gusts_10m`, les ajouter à `StartWeather`, et les afficher dans le marqueur de départ existant.

## Technical Context

TypeScript strict, React, Leaflet, Vitest ; aucune dépendance ajoutée ; navigateur uniquement.

## Constitution Check

Types stricts, fonctions pures testées (`pickWeatherAtHour`), mobile d'abord (marqueur compact), frontend
uniquement, tests Vitest : aucune violation.

## Source Code

`src/domain/types.ts`, `src/services/open-meteo/types.ts`, `src/services/open-meteo/fetch-start-weather.ts`,
`src/domain/weather/classify-weather.ts`, `src/components/map/RouteMap.tsx`, `src/App.css`,
`tests/services/open-meteo-weather.test.ts`, `tests/domain/weather.test.ts`.
