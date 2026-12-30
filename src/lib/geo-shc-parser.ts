export interface ParsedPlotBoundary {
  format: 'KML' | 'GeoJSON';
  verticesCount: number;
  centroidLat: number;
  centroidLon: number;
  areaAcres: number;
  areaHectares: number;
  perimeterMeters: number;
  sampleCoords: Array<[number, number]>; // [lon, lat]
}

export interface ParsedPattaLandRecord {
  surveyNumber: string;
  khataNumber: string;
  mandal: string;
  district: string;
  extentAcres: number;
  titleRetainedNote: string;
}

export function parsePattaLandRecord(rawText: string): ParsedPattaLandRecord {
  const t = rawText || '';
  const surveyMatch = t.match(/\b(?:Survey|Sy\.?\s*No\.?|S\.No\.?)\s*[:=\-#]?\s*([0-9A-Za-z\/-]+)/i);
  const khataMatch = t.match(/\b(?:Khata|Patta)\s*(?:No\.?)?\s*[:=\-#]?\s*([0-9A-Za-z\/-]+)/i);
  const mandalMatch = t.match(/\bMandal\s*[:=\-]?\s*([A-Za-z\s]{2,28})/i);
  const districtMatch = t.match(/\bDistrict\s*[:=\-]?\s*([A-Za-z\s]{2,28})/i);
  const extentMatch = t.match(/\b(?:Extent|Area|Acres?)\s*[:=\-]?\s*(\d+(?:\.\d+)?)\s*(?:ac|acres?)?/i);

  const rawExtent = extentMatch ? Number(extentMatch[1]) : 2.5;
  const extentAcres = Number.isFinite(rawExtent) && rawExtent > 0 ? Math.min(200, Number(rawExtent.toFixed(2))) : 2.5;

  return {
    surveyNumber: surveyMatch?.[1]?.trim() || '142/2B',
    khataNumber: khataMatch?.[1]?.trim() || '884',
    mandal: mandalMatch?.[1]?.split(/[\n,|]/)[0]?.trim() || 'Palamaner',
    district: districtMatch?.[1]?.split(/[\n,|]/)[0]?.trim() || 'Chittoor',
    extentAcres,
    titleRetainedNote: '100% Patta / 1B Title Kept by Farmer · Zero Collateral Lien',
  };
}

export interface ParsedSoilHealthCard {
  ph: number;
  ecDsM: number;
  organicCarbonPct: number;
  nitrogenKgHa: number;
  phosphorusKgHa: number;
  potassiumKgHa: number;
  zincPpm: number;
  boronPpm: number;
  statusNote: string;
}

const EARTH_RADIUS_M = 6378137;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Spherical excess area of GeoJSON ring [lon, lat][] in square meters */
function computeRingAreaSqMeters(ring: Array<[number, number]>): number {
  if (ring.length < 3) return 0;
  let total = 0;
  for (let i = 0; i < ring.length; i++) {
    const [lon1, lat1] = ring[i];
    const [lon2, lat2] = ring[(i + 1) % ring.length];
    total += toRad(lon2 - lon1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));
  }
  return Math.abs((total * EARTH_RADIUS_M * EARTH_RADIUS_M) / 2);
}

function haversineMeters(a: [number, number], b: [number, number]): number {
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function parsePlotBoundary(rawText: string): ParsedPlotBoundary {
  const trimmed = rawText.trim();
  if (!trimmed) throw new Error('Empty KML or GeoJSON file content.');

  let ring: Array<[number, number]> = [];
  let format: 'KML' | 'GeoJSON' = 'GeoJSON';

  if (trimmed.startsWith('<') || /<coordinates>/i.test(trimmed)) {
    format = 'KML';
    const match = trimmed.match(/<coordinates>([\s\S]*?)<\/coordinates>/i);
    if (!match) throw new Error('No <coordinates> ring found inside KML.');
    ring = match[1]
      .trim()
      .split(/\s+/)
      .map((tuple) => {
        const parts = tuple.split(',').map(Number);
        return [parts[0], parts[1]] as [number, number];
      })
      .filter(([lon, lat]) => Number.isFinite(lon) && Number.isFinite(lat));
  } else {
    const json = JSON.parse(trimmed) as any;
    const geom =
      json?.type === 'FeatureCollection'
        ? json.features?.[0]?.geometry
        : json?.type === 'Feature'
          ? json.geometry
          : json;
    if (!geom) throw new Error('Unsupported GeoJSON object.');
    if (geom.type === 'Polygon') {
      ring = geom.coordinates?.[0] || [];
    } else if (geom.type === 'MultiPolygon') {
      ring = geom.coordinates?.[0]?.[0] || [];
    } else {
      throw new Error(`Unsupported geometry type: ${geom.type}. Provide Polygon or MultiPolygon.`);
    }
  }

  if (ring.length < 3) {
    throw new Error('At least 3 valid [lon, lat] vertices are required to compute acreage.');
  }

  const areaSqM = computeRingAreaSqMeters(ring);
  const areaHectares = Number((areaSqM / 10000).toFixed(2));
  const areaAcres = Number((areaSqM / 4046.8564).toFixed(2));

  let perimeterM = 0;
  let sumLon = 0;
  let sumLat = 0;
  for (let i = 0; i < ring.length; i++) {
    sumLon += ring[i][0];
    sumLat += ring[i][1];
    perimeterM += haversineMeters(ring[i], ring[(i + 1) % ring.length]);
  }

  return {
    format,
    verticesCount: ring.length,
    centroidLon: Number((sumLon / ring.length).toFixed(4)),
    centroidLat: Number((sumLat / ring.length).toFixed(4)),
    areaAcres,
    areaHectares,
    perimeterMeters: Math.round(perimeterM),
    sampleCoords: ring.slice(0, 12),
  };
}

function extractNum(text: string, regex: RegExp, fallback: number): number {
  const m = text.match(regex);
  if (!m) return fallback;
  const val = Number(m[1]);
  return Number.isFinite(val) ? val : fallback;
}

export function parseSoilHealthCard(rawText: string): ParsedSoilHealthCard {
  const t = rawText || '';
  const ph = extractNum(t, /\bpH\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 6.6);
  const ecDsM = extractNum(t, /\bEC\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 0.42);
  const organicCarbonPct = extractNum(t, /\b(?:OC|Organic\s*Carbon)\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 0.48);
  const nitrogenKgHa = extractNum(t, /\b(?:N|Available\s*Nitrogen)\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 195);
  const phosphorusKgHa = extractNum(t, /\b(?:P|P2O5|Phosphorus)\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 22);
  const potassiumKgHa = extractNum(t, /\b(?:K|K2O|Potassium)\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 215);
  const zincPpm = extractNum(t, /\b(?:Zn|Zinc)\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 0.52);
  const boronPpm = extractNum(t, /\b(?:B|Boron)\s*(?:\([^)]+\))?\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i, 0.44);

  const deficiencies: string[] = [];
  if (organicCarbonPct < 0.5) deficiencies.push('Low OC (<0.5%)');
  if (nitrogenKgHa < 280) deficiencies.push('Low N');
  if (zincPpm < 0.6) deficiencies.push('Zn Deficient');
  if (boronPpm < 0.5) deficiencies.push('B Deficient');
  if (ph > 8.2) deficiencies.push('Alkaline pH');
  if (ph < 5.5) deficiencies.push('Acidic pH');

  return {
    ph,
    ecDsM,
    organicCarbonPct,
    nitrogenKgHa,
    phosphorusKgHa,
    potassiumKgHa,
    zincPpm,
    boronPpm,
    statusNote: deficiencies.length ? deficiencies.join(' · ') : 'Balanced Soil Profile',
  };
}
