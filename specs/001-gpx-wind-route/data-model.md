# Data Model

## GeoPoint

| Field | Type | Rules |
| --- | --- | --- |
| latitude | number | -90 through 90 |
| longitude | number | -180 through 180 |

## GpxLoop

| Field | Type | Rules |
| --- | --- | --- |
| name | string | Optional display name |
| points | GeoPoint[] | At least 3 usable points; all coordinates valid |
| closed | boolean | True only when first and last point are within 250 m |
| distanceMeters | number | Non-negative; derived from ordered points |

The loop is immutable after import and is retained in browser memory until replaced.

## RouteSegment

| Field | Type | Rules |
| --- | --- | --- |
| start | GeoPoint | Unique ordered segment start |
| end | GeoPoint | Unique ordered segment end |
| bearingDegrees | number | 0 through 360 |
| distanceMeters | number | Positive |
| phase | outward or return | Derived from segment position in the loop |

## WindSample

| Field | Type | Rules |
| --- | --- | --- |
| point | GeoPoint | Representative point for one segment |
| hour | ISO 8601 string | Local forecast hour |
| windSpeedKmh | number | 0 or greater |
| windDirectionDegrees | number | 0 through 360, meteorological origin |

Missing speed or direction values invalidate the sample and prevent that hour from ranking.

## RelativeWind

| Field | Type | Rules |
| --- | --- | --- |
| tailwindScalarKmh | number | Positive means tailwind; negative means headwind |
| category | headwind, tailwind, crosswind | Tailwind >= 2; headwind <= -2; otherwise crosswind |

Relative wind is a derived pure-domain value.

## DepartureRecommendation

| Field | Type | Rules |
| --- | --- | --- |
| direction | forward or reverse | Traversal direction of the loop |
| departureHour | ISO 8601 string | Hour present in returned forecast |
| score | number | Ranked descending |
| outwardHeadwindScore | number | 0 or greater |
| returnTailwindScore | number | 0 or greater |
| segments | RelativeWind[] | One derived value per route segment |
| confidence | high, medium, low | Low when no meaningful advantage is found |

Recommendations are derived from the loop and wind samples. They are not persisted.

## UI State

The active state contains `gpxLoop`, `selectedDate`, `recommendations`, `selectedRecommendation`,
`loadingState`, and `errorMessage`. Replacing the loop or changing the date discards outdated
recommendations before a new result is available.
