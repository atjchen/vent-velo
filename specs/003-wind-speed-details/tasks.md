# Tasks: Vitesse et rafales du vent au départ

- [X] T001 Ajouter `windSpeedKmh` et `gustsKmh` à `StartWeather` (`src/domain/types.ts`) et `StartWeatherHour` (`src/services/open-meteo/types.ts`)
- [X] T002 Demander `wind_speed_10m,wind_gusts_10m` et valider les valeurs (finies, ≥ 0) dans `src/services/open-meteo/fetch-start-weather.ts`
- [X] T003 Transmettre les deux valeurs dans `pickWeatherAtHour` (`src/domain/weather/classify-weather.ts`)
- [X] T004 Afficher « Vent X km/h · rafales Y km/h » dans le marqueur de départ (`src/components/map/RouteMap.tsx`, `src/App.css`)
- [X] T005 Mettre à jour les tests (`tests/services/open-meteo-weather.test.ts`, `tests/domain/weather.test.ts`)
- [X] T006 `npm run typecheck`, `npm run lint`, `npm test`
