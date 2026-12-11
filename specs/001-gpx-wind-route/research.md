# Research: GPX Loop Wind Optimization

## Open-Meteo Forecast Integration

- **Decision**: Use the public Forecast API at `https://api.open-meteo.com/v1/forecast`.
- **Rationale**: It provides browser-accessible hourly wind speed and wind direction at 10 m,
  supports `start_date` and `end_date`, and accepts comma-separated coordinates for batched route
  requests.
- **Alternatives considered**:
  - Implement a backend proxy: rejected by the frontend-only v1 constitution.
  - Query a geocoding service for route cities: unnecessary because the GPX already supplies coordinates.
  - Use current wind only: rejected because the feature requires a chosen future day and hourly options.

## GPX Parsing and Loop Validation

- **Decision**: Support GPX `<trk>` and `<rte>` records from GPX 1.0/1.1-compatible documents. Merge
  track segments in document order, require at least 3 usable points and validate closure within 250 m.
- **Rationale**: This accepts common cycling exports while rejecting nearly empty or clearly open tracks.
- **Alternatives considered**:
  - Waypoints only: rejected because waypoints do not provide a continuous route shape.
  - Exact first/last coordinate equality: rejected because common exports contain small recording gaps.

## Route Sampling

- **Decision**: Normalize the loop to at least 12 segments and use representative points no more than
  5 km apart, capped to 60 forecast coordinates per request.
- **Rationale**: This balances map detail and wind-data coverage. Route display retains every parsed
  point, while recommendation calculations use bounded representative segments.
- **Alternatives considered**:
  - Fetch every GPX point: rejected because it can create excessive API requests and unstable boundaries.
  - A single route-centroid forecast: rejected because it hides local wind variations along a loop.

## Wind-to-Route Calculation

- **Decision**: Represent wind direction as the meteorological origin direction and convert it to a
  vector toward the destination by adding 180 degrees. Calculate initial route bearing at each segment,
  then calculate tailwind scalar as `windSpeed * cos(windTowardDegrees - routeBearing)`.
- **Rationale**: Positive tailwind scalar indicates airflow toward the cyclist; negative scalar indicates
  headwind. Coordinate and angle normalization handles all route orientations.
- **Alternatives considered**:
  - Text-only north/east/south/west buckets: rejected because they lose route-relative precision.
  - Absolute wind-angle subtraction: rejected because it confuses wind origin and wind destination.

## Categorization and Ranking

- **Decision**: Classify a segment as tailwind when the scalar is at least 2 km/h, headwind when it is
  at most -2 km/h, and crosswind otherwise. Rank each direction/hour by mean headwind reward in the
  first half plus mean tailwind reward in the second half.
- **Rationale**: The thresholds prevent weak winds from being presented as strong conditions. The
  half-based score directly measures the requested experience.
- **Alternatives considered**:
  - Ranking only by average scalar: rejected because it can optimize only tailwind and ignore the beginning.
  - Neutral as a perfect dead-zone: rejected because weak wind still needs a clear explanation.

## Departure and Time Representation

- **Decision**: Display hourly departure options from the forecast date, limited to hours returned by
  Open-Meteo and with local timezone values. Estimate segment arrival times using route length and a
  configurable 20 km/h reference cycling speed.
- **Rationale**: Hourly data are the stable default; the reference speed makes the route-long time
  progression meaningful without pretending to know the cyclist's exact pace.
- **Alternatives considered**:
  - User-entered cycling speed: useful later but not required for v1 and would add UX scope.
  - 15-minute options: rejected because they are not guaranteed by the selected forecast source.

## Design and Accessibility

- **Decision**: Use Leaflet with route segments drawn as separate polylines, color plus text/legend
  labels, and accessible controls with visible focus states.
- **Rationale**: Leaflet supports the map display and segment-based styling. Text and patterns accompany
  color to satisfy the high-contrast and accessibility success criteria.
- **Alternatives considered**:
  - One colored polyline: rejected because Leaflet styling cannot encode several wind categories reliably.
  - Canvas-only rendering: rejected because it provides poorer keyboard and text accessibility.
