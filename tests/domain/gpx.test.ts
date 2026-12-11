// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { GpxParseError, parseGpxText } from '../../src/domain/gpx/parse-gpx';

describe('GPX parser', () => {
  it('parses track points and validates a closed loop', () => {
    const xml = `<?xml version="1.0"?>
      <gpx><trk><name>Boucle test</name><trkseg>
      <trkpt lat="48.8566" lon="2.3522"/><trkpt lat="48.857" lon="2.353"/>
      <trkpt lat="48.8566" lon="2.3522"/></trkseg></trk></gpx>`;
    const loop = parseGpxText(xml);
    expect(loop.name).toBe('Boucle test');
    expect(loop.closed).toBe(true);
    expect(loop.points).toHaveLength(3);
  });

  it('rejects an open loop', () => {
    const xml = `<gpx><rte><rtept lat="48" lon="2"/><rtept lat="49" lon="3"/><rtept lat="50" lon="4"/></rte></gpx>`;
    expect(() => parseGpxText(xml)).toThrow(GpxParseError);
  });

  it('rejects missing coordinate values', () => {
    expect(() => parseGpxText(`<gpx><trk><trkseg><trkpt lat="48"/></trkseg></trk></gpx>`)).toThrow(GpxParseError);
  });
});
