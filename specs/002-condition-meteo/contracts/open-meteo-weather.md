# Open-Meteo Weather Contract (départ)

## Request

`GET https://api.open-meteo.com/v1/forecast`

| Parameter | Value |
| --- | --- |
| latitude | Latitude du premier point de la trace |
| longitude | Longitude du premier point de la trace |
| hourly | `temperature_2m,weather_code` |
| start_date | Date sélectionnée `YYYY-MM-DD` |
| end_date | Date sélectionnée `YYYY-MM-DD` |
| timezone | `auto` |

Requête en lecture seule, sans contenu GPX ni identité.

## Response (objet unique car un seul point)

- `hourly.time`: horodatages locaux
- `hourly.temperature_2m`: °C
- `hourly.weather_code`: codes WMO

L'adaptateur REJETTE (erreur typée) les tableaux manquants ou de longueurs différentes. Il ignore les heures dont la
température n'est pas finie ou dont le code n'est pas un entier ou dont `time` n'appartient pas à la date demandée.

## Adapter

```ts
type StartWeatherHour = { time: string; temperatureC: number; weatherCode: number };

declare function fetchStartWeather(request: {
  point: { latitude: number; longitude: number };
  date: string;
}): Promise<readonly StartWeatherHour[]>;
```

Réutilise `OpenMeteoError`. Un échec n'interrompt pas le chargement du vent.

## UI Contract

- Marqueur au premier point de la trace : icône de condition + température arrondie, `aria-label` du type « Soleil, 12 °C ».
- Absence de donnée : marqueur « Météo indisponible » (ou ligne de statut), la carte et le vent restent utilisables.
- Légende : 3 entrées (Soleil, Nuageux, Pluie) avec icône et libellé.
