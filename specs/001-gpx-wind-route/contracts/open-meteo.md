# Open-Meteo Browser Contract

## Forecast Request

The browser MUST call:

`GET https://api.open-meteo.com/v1/forecast`

Required query parameters:

| Parameter | Value |
| --- | --- |
| latitude | Comma-separated representative route latitudes |
| longitude | Comma-separated matching route longitudes |
| hourly | `wind_speed_10m,wind_direction_10m` |
| start_date | Selected local date in `YYYY-MM-DD` format |
| end_date | Selected local date in `YYYY-MM-DD` format |
| timezone | `auto` |

The request is read-only and does not include GPX contents or user identity.

## Successful Response

The response is an array when multiple coordinates are supplied. One item per coordinate MUST contain:

- `latitude`: approximate requested latitude
- `longitude`: approximate requested longitude
- `hourly.time`: ISO-style local hourly timestamps
- `hourly.wind_speed_10m`: speed values in km/h
- `hourly.wind_direction_10m`: meteorological origin degrees
- `location_id`: location index where supplied by the service

The adapter MUST reject missing or mismatched arrays, missing coordinates, invalid speed/direction values,
and timestamps outside the selected date.

## Adapter Contract

```ts
type ForecastRequest = {
  points: ReadonlyArray<{ latitude: number; longitude: number }>;
  date: string;
};

type WindForecast = {
  point: { latitude: number; longitude: number };
  hourly: ReadonlyArray<{
    time: string;
    windSpeedKmh: number;
    windDirectionDegrees: number;
  }>;
};

declare function fetchRouteWindForecast(
  request: ForecastRequest,
): Promise<readonly WindForecast[]>;
```

The adapter maps external field names to the application model and raises a typed error for network,
HTTP, schema or out-of-range date failures. React state is responsible for rendering that typed error.
