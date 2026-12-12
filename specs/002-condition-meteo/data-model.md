# Data Model: Conditions météo sur le parcours

## SkyCondition

`'sun' | 'cloud' | 'rain'`

Libellés : `sun` → « Soleil », `cloud` → « Nuageux », `rain` → « Pluie ».

## StartWeatherHour

| Champ | Type | Règle |
| --- | --- | --- |
| `time` | `string` | Heure locale ISO (`YYYY-MM-DDTHH:00`), du jour sélectionné |
| `temperatureC` | `number` | Fini |
| `weatherCode` | `number` | Code WMO entier ; classé par `classifyWeatherCode` |

## StartWeather (valeur affichée)

| Champ | Type | Règle |
| --- | --- | --- |
| `temperatureC` | `number` | Arrondi à l'unité à l'affichage |
| `sky` | `SkyCondition` | Issu de `classifyWeatherCode` |

## Fonctions pures

- `classifyWeatherCode(code: number): SkyCondition | undefined` — `undefined` pour tout code non reconnu ou non fini.
- `pickWeatherAtHour(hours: readonly StartWeatherHour[], hour: string): StartWeather | undefined` — `undefined` si l'heure est absente ou si la classification échoue.

## États dans `App`

`startWeatherHours`: `readonly StartWeatherHour[] | 'unavailable' | undefined` (non chargé). L'indicateur dérive de
`pickWeatherAtHour(startWeatherHours, selected.departureHour)` ; aucune donnée persistée.
