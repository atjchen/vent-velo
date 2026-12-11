import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { GpxLoop, RelativeWind, RouteSegment } from '../../domain/types';
import { WindLegend } from './WindLegend';
import { segmentStyles } from './segmentStyles';

interface RouteMapProps {
  loop: GpxLoop;
  segments?: readonly RouteSegment[];
  relativeWinds?: readonly RelativeWind[];
}

export function RouteMap({ loop, segments, relativeWinds }: RouteMapProps) {
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapElement.current) return;
    mapRef.current ??= L.map(mapElement.current, { attributionControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapRef.current);
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) return;
      map.removeLayer(layer);
    });

    if (segments && relativeWinds) {
      segments.forEach((segment, index) => {
        const wind = relativeWinds[index];
        if (!wind) return;
        const style = segmentStyles[wind.category];
        L.polyline(
          [[segment.start.latitude, segment.start.longitude], [segment.end.latitude, segment.end.longitude]],
          { color: style.color, weight: 7, dashArray: style.dashArray, lineCap: 'round' },
        ).addTo(map);
      });
    } else {
      const latLngs = loop.points.map((point) => [point.latitude, point.longitude] as [number, number]);
      L.polyline(latLngs, { color: '#3a86ff', weight: 7 }).addTo(map);
    }
    const bounds = L.latLngBounds(loop.points.map((point) => [point.latitude, point.longitude] as [number, number]));
    map.fitBounds(bounds, { padding: [24, 24] });
  }, [loop, segments, relativeWinds]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const invalidate = () => map.invalidateSize();
    window.addEventListener('resize', invalidate);
    window.addEventListener('orientationchange', invalidate);
    return () => {
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('orientationchange', invalidate);
    };
  }, []);

  return (
    <section className="map-section" aria-label="Carte de la boucle">
      <div ref={mapElement} className="map" role="region" aria-label="Trace cycliste sur la carte" />
      <WindLegend />
    </section>
  );
}
