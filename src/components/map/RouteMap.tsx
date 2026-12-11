import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { GpxLoop, RelativeWind, RouteSegment, StartWeather } from '../../domain/types';
import { WindLegend } from './WindLegend';
import { WeatherLegend } from './WeatherLegend';
import { skyStyles } from './skyStyles';
import { segmentStyles } from './segmentStyles';
import { initialBearingDegrees } from '../../domain/route/geometry';

interface RouteMapProps {
  loop: GpxLoop;
  segments?: readonly RouteSegment[];
  relativeWinds?: readonly RelativeWind[];
  reversed?: boolean;
  startWeather?: StartWeather | 'unavailable';
}

const ARROW_EVERY_METERS = 5000;
const formatKmh = (value?: number) => value === undefined ? 'n/d' : `${Math.round(value)} km/h`;
const toLatLng = (point: { latitude: number; longitude: number }): [number, number] => [point.latitude, point.longitude];

export function RouteMap({ loop, segments, relativeWinds, reversed = false, startWeather }: RouteMapProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapElement.current) return;
    const map = L.map(mapElement.current, { attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);
    mapRef.current = map;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(mapElement.current);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) return;
      map.removeLayer(layer);
    });

    if (segments && relativeWinds) {
      let travelled = 0;
      segments.forEach((segment, index) => {
        const wind = relativeWinds[index];
        // Le retour est décalé de 2,5 km pour que ses flèches ne tombent pas sur celles de l'aller
        const shifted = travelled - (segment.phase === 'return' ? ARROW_EVERY_METERS / 2 : 0);
        travelled += segment.distanceMeters;
        if (!wind) return;
        const style = segmentStyles[wind.category];
        const from = loop.points.indexOf(segment.start);
        const to = loop.points.indexOf(segment.end);
        const valid = from >= 0 && to > from;
        L.polyline(
          (valid ? loop.points.slice(from, to + 1) : [segment.start, segment.end]).map(toLatLng),
          { color: style.color, weight: 4, dashArray: style.dashArray, lineCap: 'round' },
        ).addTo(map);
        const nextMark = (Math.floor(shifted / ARROW_EVERY_METERS) + 1) * ARROW_EVERY_METERS;
        if (!valid || nextMark > shifted + segment.distanceMeters) return;
        const at = from + Math.floor((to - from) * ((nextMark - shifted) / segment.distanceMeters));
        const ahead = loop.points[Math.min(at + Math.max(1, Math.round((to - from) / 8)), to)];
        const bearing = (initialBearingDegrees(loop.points[at], ahead) + (reversed ? 180 : 0)) % 360;
        L.marker(toLatLng(loop.points[at]), {
          interactive: false,
          icon: L.divIcon({
            className: 'direction-arrow',
            html: `<span style="color:${style.color};transform:rotate(${bearing}deg)">▲</span>`,
            iconSize: [18, 18],
          }),
        }).addTo(map);
      });
    } else {
      L.polyline(loop.points.map(toLatLng), { color: '#3a86ff', weight: 7 }).addTo(map);
    }
    if (startWeather) {
      const label = startWeather === 'unavailable'
        ? 'Météo indisponible'
        : `${skyStyles[startWeather.sky].label}, ${Math.round(startWeather.temperatureC)} °C, vent ${formatKmh(startWeather.windSpeedKmh)}, rafales ${formatKmh(startWeather.gustsKmh)}`;
      const text = startWeather === 'unavailable'
        ? '—'
        : `${skyStyles[startWeather.sky].icon} ${Math.round(startWeather.temperatureC)}°<br>Vent ${formatKmh(startWeather.windSpeedKmh)}<br>Raf. ${formatKmh(startWeather.gustsKmh)}`;
      L.marker(toLatLng(loop.points[0]), {
        interactive: false,
        title: label,
        icon: L.divIcon({
          className: 'start-weather',
          html: `<span role="img" aria-label="${label}">${text}</span>`,
          iconSize: [80, 62],
          iconAnchor: [40, 74],
        }),
      }).addTo(map);
    }
  }, [loop, segments, relativeWinds, reversed, startWeather]);

  useEffect(() => {
    mapRef.current?.fitBounds(L.latLngBounds(loop.points.map(toLatLng)), { padding: [24, 24] });
  }, [loop]);

  return (
    <section className="map-section" aria-label="Carte de la boucle">
      <div ref={mapElement} className="map" role="region" aria-label="Trace cycliste sur la carte" />
      <WindLegend />
      <WeatherLegend />
    </section>
  );
}
