'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  LocateFixed,
  MapPin,
  Undo2,
  Trash2,
  Download,
  CheckCircle2,
  Satellite,
  Map as MapIcon,
  Crosshair,
  Search,
  AlertCircle,
  SquareDashedBottom,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { useToast } from '@/hooks/use-toast';
import { resolveBestBrowserLocation } from '@/lib/browser-location';

export type GeoVertex = [number, number]; // [lat, lon]

interface RealMapParcelPlotterProps {
  cropZonePct: number;
  pondZonePct: number;
  coldPadPct: number;
  onPartitionChange: (cropPct: number) => void;
}

type MapTileMode = 'hybrid' | 'satellite' | 'osm';

const TILE_MODES: Record<
  MapTileMode,
  { label: string; url: string; attribution: string; maxNativeZoom: number; maxZoom: number }
> = {
  hybrid: {
    label: 'Google Hybrid',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Imagery',
    maxNativeZoom: 20,
    maxZoom: 21,
  },
  satellite: {
    label: 'ESRI Aerial',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxNativeZoom: 17,
    maxZoom: 20,
  },
  osm: {
    label: 'Village Roads',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxNativeZoom: 19,
    maxZoom: 20,
  },
};

function haversineMeters(a: GeoVertex, b: GeoVertex): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function computePolygonMetrics(vertices: GeoVertex[]) {
  if (vertices.length < 3) {
    return {
      sqMeters: 0,
      acres: 0,
      hectares: 0,
      guntas: 0,
      cents: 0,
      perimeterM: 0,
      centroid: vertices[0] || null,
    };
  }
  const avgLatRad = (vertices.reduce((s, p) => s + p[0], 0) / vertices.length) * (Math.PI / 180);
  const metersPerDegLat = 111132.92;
  const metersPerDegLon = 111319.49 * Math.cos(avgLatRad);

  let area2 = 0;
  let perimeter = 0;
  for (let i = 0; i < vertices.length; i++) {
    const j = (i + 1) % vertices.length;
    const x1 = vertices[i][1] * metersPerDegLon;
    const y1 = vertices[i][0] * metersPerDegLat;
    const x2 = vertices[j][1] * metersPerDegLon;
    const y2 = vertices[j][0] * metersPerDegLat;
    area2 += x1 * y2 - x2 * y1;
    perimeter += haversineMeters(vertices[i], vertices[j]);
  }
  const sqMeters = Math.abs(area2) / 2;
  const hectares = +(sqMeters / 10000).toFixed(2);
  const acres = +(sqMeters / 4046.86).toFixed(2);
  const guntas = +(acres * 40).toFixed(1);
  const cents = +(acres * 100).toFixed(1);
  const centroidLat = +(vertices.reduce((s, p) => s + p[0], 0) / vertices.length).toFixed(6);
  const centroidLon = +(vertices.reduce((s, p) => s + p[1], 0) / vertices.length).toFixed(6);

  return {
    sqMeters: Math.round(sqMeters),
    acres,
    hectares,
    guntas,
    cents,
    perimeterM: Math.round(perimeter),
    centroid: [centroidLat, centroidLon] as GeoVertex,
  };
}

function makePresetRectangle(centerLat: number, centerLon: number, targetAcres: number): GeoVertex[] {
  const areaM2 = targetAcres * 4046.86;
  const sideM = Math.sqrt(areaM2);
  const halfLat = sideM / 2 / 111132.92;
  const halfLon = sideM / 2 / (111319.49 * Math.cos((centerLat * Math.PI) / 180));
  return [
    [+(centerLat + halfLat).toFixed(6), +(centerLon - halfLon).toFixed(6)],
    [+(centerLat + halfLat).toFixed(6), +(centerLon + halfLon).toFixed(6)],
    [+(centerLat - halfLat).toFixed(6), +(centerLon + halfLon).toFixed(6)],
    [+(centerLat - halfLat).toFixed(6), +(centerLon - halfLon).toFixed(6)],
  ];
}

export default function RealMapParcelPlotter({
  cropZonePct,
  pondZonePct,
  coldPadPct,
  onPartitionChange,
}: RealMapParcelPlotterProps) {
  const { activePlot, updatePlotFields, syncLivePlotTelemetry } = useRiceOs();
  const { toast } = useToast();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const tileRef = useRef<any>(null);
  const polygonLayerRef = useRef<any>(null);
  const gpsLayerRef = useRef<any>(null);

  const [tileMode, setTileMode] = useState<MapTileMode>('hybrid');
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [tapToAdd, setTapToAdd] = useState<boolean>(true);
  const tapToAddRef = useRef<boolean>(true);
  tapToAddRef.current = tapToAdd;
  const suppressMapClickUntilRef = useRef<number>(0);
  const lastHubIdRef = useRef<string>(activePlot.hubId);
  const [geoQuery, setGeoQuery] = useState<string>(activePlot.hubName);
  const [searchBusy, setSearchBusy] = useState<boolean>(false);
  const [gpsBusy, setGpsBusy] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string>('');

  const [anchorCenter, setAnchorCenter] = useState<GeoVertex>([activePlot.lat, activePlot.lon]);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number; accuracyM: number; mode: string } | null>(
    null
  );
  const [identifiedLocation, setIdentifiedLocation] = useState<{
    label: string;
    state: string;
    district: string;
    postcode: string;
    icarZone: string;
    recommendedCrop: string;
    soilOrder: string;
    source: string;
  }>({
    label: activePlot.hubName,
    state: activePlot.state,
    district: '',
    postcode: '',
    icarZone: 'Southern Plateau & Hills',
    recommendedCrop: activePlot.crop,
    soilOrder: activePlot.soilType,
    source: 'Hub Preset',
  });

  const [vertices, setVertices] = useState<GeoVertex[]>(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('rice_saved_plot_v1') : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(
            (pt): pt is GeoVertex =>
              Array.isArray(pt) &&
              pt.length === 2 &&
              typeof pt[0] === 'number' &&
              typeof pt[1] === 'number' &&
              Number.isFinite(pt[0]) &&
              Number.isFinite(pt[1]) &&
              pt[0] >= -90 &&
              pt[0] <= 90 &&
              pt[1] >= -180 &&
              pt[1] <= 180
          );
          if (valid.length >= 3) return valid;
        }
      }
    } catch {
      // ignore storage errors
    }
    return makePresetRectangle(activePlot.lat, activePlot.lon, Math.max(0.5, activePlot.acres || 2.5));
  });
  const [syncMessage, setSyncMessage] = useState<string>('');

  // Persist valid drawn vertices so switching tabs preserves the farmer's boundary
  useEffect(() => {
    if (vertices.length < 3) return;
    try {
      localStorage.setItem('rice_saved_plot_v1', JSON.stringify(vertices));
    } catch {
      // ignore storage quota errors
    }
  }, [vertices]);

  // Re-center plotter cleanly when user switches hubs in top RICE OS switcher (but not during local GPS tweaks)
  useEffect(() => {
    if (activePlot.hubId === lastHubIdRef.current) return;
    lastHubIdRef.current = activePlot.hubId;
    setAnchorCenter([activePlot.lat, activePlot.lon]);
    setGeoQuery(activePlot.hubName);
    setVertices(makePresetRectangle(activePlot.lat, activePlot.lon, Math.max(0.5, activePlot.acres || 2.5)));
    if (mapRef.current) {
      mapRef.current.flyTo([activePlot.lat, activePlot.lon], 16, { duration: 0.9 });
    }
  }, [activePlot.hubId, activePlot.hubName, activePlot.lat, activePlot.lon, activePlot.acres]);

  const metrics = useMemo(() => computePolygonMetrics(vertices), [vertices]);

  const identifyCoordinate = useCallback(async (lat: number, lon: number, labelOverride?: string) => {
    try {
      const res = await fetch(`/api/india-geocode?lat=${lat}&lon=${lon}`);
      if (!res.ok) return null;
      const data = await res.json();
      const label =
        labelOverride ||
        data.locationLabel ||
        data.displayName?.split(',').slice(0, 3).join(', ') ||
        `Farm (${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E)`;
      const info = {
        label,
        state: data.state || 'India',
        district: data.district || '',
        postcode: data.postcode || '',
        icarZone: data.icar?.zone || 'Indian Agro-Climatic Zone',
        recommendedCrop: data.icar?.kharif?.[0] || 'Tomato',
        soilOrder: data.icar?.soilOrder || 'Regional Soil',
        source: data.source || 'Geocoded',
      };
      setIdentifiedLocation(info);
      setGeoQuery(label);
      return info;
    } catch {
      return null;
    }
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    let cancelled = false;
    let resizeObs: ResizeObserver | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: anchorCenter,
        zoom: 17,
        maxZoom: 21,
        doubleClickZoom: false, // prevent double-clicking a pin from zooming wildly
        zoomControl: true,
      });

      const cfg = TILE_MODES.hybrid;
      const tile = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxNativeZoom: cfg.maxNativeZoom,
        maxZoom: cfg.maxZoom,
      }).addTo(map);

      tileRef.current = tile;
      tile.on('tileerror', () => {
        setTileMode((prev) => (prev !== 'osm' ? 'osm' : prev));
        setStatusNotice('Satellite tile CDN throttled — switched cleanly to OpenStreetMap street base.');
      });
      polygonLayerRef.current = L.layerGroup().addTo(map);
      gpsLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setMapReady(true);

      // Click anywhere on map to append a corner coordinate (ignoring clicks right after pin drag/delete)
      map.on('click', (e: any) => {
        if (!tapToAddRef.current) return;
        if (Date.now() < suppressMapClickUntilRef.current) return;
        const { lat, lng } = e.latlng;
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        const pt: GeoVertex = [+lat.toFixed(6), +lng.toFixed(6)];
        setVertices((prev) => [...prev, pt]);
        setSyncMessage('');
      });

      setTimeout(() => map.invalidateSize(), 180);
      setTimeout(() => map.invalidateSize(), 550);
      resizeObs = new ResizeObserver(() => map.invalidateSize());
      resizeObs.observe(mapContainerRef.current);
    })();

    return () => {
      cancelled = true;
      setMapReady(false);
      if (resizeObs) resizeObs.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        polygonLayerRef.current = null;
        gpsLayerRef.current = null;
        tileRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch tile layers cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    (async () => {
      const L = (await import('leaflet')).default;
      if (tileRef.current) map.removeLayer(tileRef.current);
      const cfg = TILE_MODES[tileMode];
      const nextTile = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxNativeZoom: cfg.maxNativeZoom,
        maxZoom: cfg.maxZoom,
      }).addTo(map);
      nextTile.on('tileerror', () => {
        if (tileMode !== 'osm') {
          setTileMode('osm');
          setStatusNotice('Satellite tile CDN unreachable — fell back to OpenStreetMap tiles.');
        }
      });
      tileRef.current = nextTile;
      tileRef.current.bringToBack();
    })();
  }, [tileMode, mapReady]);

  // Draw GPS Beacon + Accuracy Radius
  useEffect(() => {
    const group = gpsLayerRef.current;
    if (!group || !mapReady) return;
    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();
      if (!gpsCoords) return;

      L.circle([gpsCoords.lat, gpsCoords.lon], {
        radius: Math.max(15, Math.min(gpsCoords.accuracyM, 250)),
        interactive: false,
        color: '#38BDF8',
        weight: 1.5,
        fillColor: '#0EA5E9',
        fillOpacity: 0.16,
      }).addTo(group);

      L.circleMarker([gpsCoords.lat, gpsCoords.lon], {
        radius: 7,
        interactive: false,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: '#0284C7',
        fillOpacity: 1,
      }).addTo(group);
    })();
  }, [gpsCoords, mapReady]);

  // Draw Polygon + Draggable 24x24px Vertex Pins + Edge Meter Lengths
  useEffect(() => {
    const group = polygonLayerRef.current;
    if (!group || !mapReady) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();
      if (vertices.length === 0) return;

      if (vertices.length >= 3) {
        L.polygon(vertices, {
          interactive: false, // keep map clickable inside polygon!
          color: '#F59E0B',
          weight: 2.5,
          fillColor: '#10B981',
          fillOpacity: 0.24,
        }).addTo(group);
      } else if (vertices.length === 2) {
        L.polyline(vertices, {
          interactive: false,
          color: '#F59E0B',
          weight: 2.5,
          dashArray: '5 5',
        }).addTo(group);
      }

      if (vertices.length >= 2) {
        vertices.forEach((pt, i) => {
          if (vertices.length === 2 && i === 1) return;
          const next = vertices[(i + 1) % vertices.length];
          const midLat = (pt[0] + next[0]) / 2;
          const midLon = (pt[1] + next[1]) / 2;
          const lenM = Math.round(haversineMeters(pt, next));
          L.marker([midLat, midLon], {
            interactive: false,
            icon: L.divIcon({
              className: 'rice-edge-label',
              html: `<div style="transform:translate(-50%,-50%);background:rgba(4,13,9,0.88);color:#7DD3FC;border:1px solid rgba(125,211,252,0.5);padding:1px 6px;border-radius:4px;font-family:monospace;font-size:10px;font-weight:700;white-space:nowrap;">${lenM}m</div>`,
              iconSize: [44, 18],
              iconAnchor: [22, 9],
            }),
          }).addTo(group);
        });
      }

      vertices.forEach((pt, idx) => {
        const marker = L.marker(pt, {
          draggable: true,
          title: `Corner P${idx + 1} — Drag to reshape, double-click to remove`,
          icon: L.divIcon({
            className: 'rice-vertex-pin',
            html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:#DF9F26;border:2.5px solid #FFFFFF;color:#091912;font-family:monospace;font-size:10px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,0.55);cursor:grab;">P${idx + 1}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
        }).addTo(group);

        marker.on('dragstart', () => {
          suppressMapClickUntilRef.current = Date.now() + 350;
        });

        marker.on('dragend', (ev: any) => {
          suppressMapClickUntilRef.current = Date.now() + 350;
          const ll = ev.target.getLatLng();
          setVertices((prev) =>
            prev.map((item, i) => (i === idx ? [+ll.lat.toFixed(6), +ll.lng.toFixed(6)] : item))
          );
          setSyncMessage('');
        });

        marker.on('click', (ev: any) => {
          L.DomEvent.stopPropagation(ev);
          suppressMapClickUntilRef.current = Date.now() + 350;
        });

        marker.on('dblclick contextmenu', (ev: any) => {
          L.DomEvent.stopPropagation(ev);
          L.DomEvent.preventDefault(ev);
          suppressMapClickUntilRef.current = Date.now() + 450;
          setVertices((prev) => prev.filter((_, i) => i !== idx));
          setSyncMessage('');
        });
      });
    })();
  }, [vertices, mapReady]);

  // 3-Tier Reliable Location Lock (GPS High -> Network GPS -> IP/Vercel Geo)
  const handleAllowGpsLocation = async () => {
    setStatusNotice('');
    setGpsBusy(true);
    try {
      const loc = await resolveBestBrowserLocation();
      setGpsCoords({ lat: loc.lat, lon: loc.lon, accuracyM: loc.accuracyM, mode: loc.mode });
      setAnchorCenter([loc.lat, loc.lon]);
      if (loc.warning) setStatusNotice(loc.warning);

      const starterRect = makePresetRectangle(loc.lat, loc.lon, Math.max(1.0, activePlot.acres || 2.0));
      setVertices(starterRect);

      if (mapRef.current) {
        mapRef.current.flyTo([loc.lat, loc.lon], loc.mode === 'ip-fallback' ? 14 : 18, { duration: 1.0 });
      }

      const info = await identifyCoordinate(loc.lat, loc.lon);
      if (info) {
        updatePlotFields({
          hubName: info.label,
          state: info.state,
          lat: loc.lat,
          lon: loc.lon,
          soilType: info.soilOrder,
        });
        toast({
          title: `Location Identified: ${info.label}`,
          description: `${loc.lat.toFixed(5)}°N, ${loc.lon.toFixed(5)}°E · ${info.icarZone}`,
        });
      }
    } catch {
      setStatusNotice('Could not reach location service. Search your village or PIN code below.');
    } finally {
      setGpsBusy(false);
    }
  };

  const handleSearchPlace = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!geoQuery.trim()) return;
    setSearchBusy(true);
    setStatusNotice('');
    try {
      const res = await fetch(`/api/india-geocode?q=${encodeURIComponent(geoQuery.trim())}`);
      if (res.ok) {
        const data = await res.json();
        const lat = Number(data.lat);
        const lon = Number(data.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
          setStatusNotice(`Could not locate "${geoQuery.trim()}". Try a nearby town, district, or 6-digit PIN code.`);
          return;
        }
        const label = data.locationLabel || data.displayName?.split(',').slice(0, 3).join(', ') || geoQuery.trim();
        setAnchorCenter([lat, lon]);
        setVertices(makePresetRectangle(lat, lon, Math.max(1.0, activePlot.acres || 2.0)));
        setIdentifiedLocation({
          label,
          state: data.state || 'India',
          district: data.district || '',
          postcode: data.postcode || '',
          icarZone: data.icar?.zone || 'Indian Agro-Climatic Zone',
          recommendedCrop: data.icar?.kharif?.[0] || activePlot.crop,
          soilOrder: data.icar?.soilOrder || activePlot.soilType,
          source: data.source || 'Geocoded',
        });
        if (mapRef.current) {
          mapRef.current.flyTo([lat, lon], 16, { duration: 1.0 });
        }
      }
    } finally {
      setSearchBusy(false);
    }
  };

  const dropBoxAtMapCenter = () => {
    const centerObj = mapRef.current?.getCenter?.();
    const lat = centerObj ? +centerObj.lat.toFixed(6) : anchorCenter[0];
    const lon = centerObj ? +centerObj.lng.toFixed(6) : anchorCenter[1];
    setVertices(makePresetRectangle(lat, lon, Math.max(1.0, activePlot.acres || 2.0)));
    void identifyCoordinate(lat, lon);
    setSyncMessage('');
  };

  const dropCornerAtLiveGps = () => {
    if (!gpsCoords) {
      void handleAllowGpsLocation();
      return;
    }
    setVertices((prev) => [...prev, [gpsCoords.lat, gpsCoords.lon]]);
    setSyncMessage('');
  };

  const syncPlotEverywhere = async () => {
    if (metrics.acres <= 0 || !metrics.centroid) return;
    const cLat = metrics.centroid[0];
    const cLon = metrics.centroid[1];
    const resolved = await identifyCoordinate(cLat, cLon);
    const updatedPlot = {
      ...activePlot,
      hubName: resolved?.label || identifiedLocation.label || geoQuery.trim(),
      state: resolved?.state || identifiedLocation.state || activePlot.state,
      lat: cLat,
      lon: cLon,
      acres: metrics.acres,
      soilType: resolved?.soilOrder || identifiedLocation.soilOrder || activePlot.soilType,
    };
    updatePlotFields(updatedPlot);
    void syncLivePlotTelemetry(updatedPlot);
    setSyncMessage(
      `Synced ${metrics.acres} ac (${metrics.guntas} guntas) at ${updatedPlot.hubName} across all 21 workspaces, Weather, Soil & Digital Twin.`
    );
    toast({
      title: 'Farm Plot Mapped & Synced',
      description: `${metrics.acres} acres locked at ${updatedPlot.hubName}`,
    });
  };

  const exportGeoJson = () => {
    if (vertices.length < 3) return;
    const coords = vertices.map(([lat, lon]) => [lon, lat]);
    coords.push(coords[0]);
    const geojson = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {
            location: identifiedLocation.label,
            state: identifiedLocation.state,
            icarZone: identifiedLocation.icarZone,
            acres: metrics.acres,
            hectares: metrics.hectares,
            perimeterM: metrics.perimeterM,
            partition: { cropZonePct, pondZonePct, coldPadPct },
          },
          geometry: {
            type: 'Polygon',
            coordinates: [coords],
          },
        },
      ],
    };
    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-FARM-${metrics.acres}ac.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rice-panel-enter mt-5 space-y-4">
      {/* Top Bar: Allow Live GPS + Search Any Place/PIN + Map Layer Toggle */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <button
            type="button"
            onClick={() => void handleAllowGpsLocation()}
            disabled={gpsBusy}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sky-800 disabled:opacity-60"
          >
            <LocateFixed className={`h-4 w-4 ${gpsBusy ? 'animate-spin' : ''}`} />
            <span>{gpsBusy ? 'Identifying Location...' : 'Allow Location & Map My Farm'}</span>
          </button>

          <form onSubmit={handleSearchPlace} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={geoQuery}
                onChange={(e) => setGeoQuery(e.target.value)}
                placeholder="Search ANY village, mandal, city or PIN code (e.g. Palamaner, 517408, Warangal)..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searchBusy}
              className="shrink-0 cursor-pointer rounded-lg bg-[#0A3B1E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#082d17] disabled:opacity-60"
            >
              {searchBusy ? 'Finding...' : 'Locate Map'}
            </button>
          </form>

          <div className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-white p-1">
            {(Object.keys(TILE_MODES) as MapTileMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTileMode(mode)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  tileMode === mode ? 'bg-[#0A3B1E] text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {mode !== 'osm' ? <Satellite className="h-3 w-3" /> : <MapIcon className="h-3 w-3" />}
                <span>{TILE_MODES[mode].label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Exact Identified Location Ribbon */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-800">
            <MapPin className="h-3.5 w-3.5 text-emerald-700" />
            <span className="font-semibold">{identifiedLocation.label}</span>
            {identifiedLocation.postcode && (
              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 ring-1 ring-slate-200">
                PIN {identifiedLocation.postcode}
              </span>
            )}
            <span className="font-mono text-[11px] text-emerald-800">
              · {identifiedLocation.icarZone} · {identifiedLocation.soilOrder}
            </span>
          </div>
          {gpsCoords && (
            <span className="font-mono text-[11px] font-semibold text-sky-700 tabular-nums">
              {gpsCoords.mode === 'ip-fallback' ? 'Approx IP Lock' : 'GPS Lock'}: {gpsCoords.lat.toFixed(5)}°N,{' '}
              {gpsCoords.lon.toFixed(5)}°E (±{gpsCoords.accuracyM}m)
            </span>
          )}
        </div>

        {statusNotice && (
          <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>{statusNotice}</span>
          </div>
        )}
      </div>

      {/* Interactive Satellite Map + Live Area & Sync Panel */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#07130E] lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5 text-white">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                Click Map to Add Corners · Drag Gold Pins (P1–P4) · Double-Click Pin to Remove
              </div>
              <div className="text-[11px] text-slate-300">
                {vertices.length} mapped corners · Pan to any field and click &ldquo;Plot Here&rdquo; or drag pins onto bunds
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTapToAdd((p) => !p)}
                className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                  tapToAdd
                    ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                    : 'border-white/20 bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <MapPin className="h-3 w-3" />
                <span>{tapToAdd ? 'Tap Map: Adding' : 'Drag Pins Only'}</span>
              </button>
              <button
                type="button"
                onClick={dropBoxAtMapCenter}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-200 hover:bg-amber-500/35"
              >
                <SquareDashedBottom className="h-3 w-3" />
                <span>Plot Here</span>
              </button>
              <button
                type="button"
                onClick={dropCornerAtLiveGps}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-sky-400/40 bg-sky-500/20 px-2.5 py-1 font-mono text-[10px] font-semibold text-sky-200 hover:bg-sky-500/35"
              >
                <Crosshair className="h-3 w-3" />
                <span>Drop @ GPS</span>
              </button>
              {[1, 2.5, 5].map((ac) => (
                <button
                  key={ac}
                  type="button"
                  onClick={() => {
                    const center = metrics.centroid || anchorCenter;
                    setVertices(makePresetRectangle(center[0], center[1], ac));
                    mapRef.current?.flyTo(center, ac >= 4 ? 16 : 17, { duration: 0.8 });
                  }}
                  className="cursor-pointer rounded border border-emerald-400/30 bg-emerald-500/15 px-2 py-1 font-mono text-[10px] text-emerald-200 hover:bg-emerald-500/30"
                >
                  {ac} Ac
                </button>
              ))}
              <button
                type="button"
                onClick={() => setVertices((prev) => prev.slice(0, -1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/15 bg-white/10 px-2 py-1 text-[11px] text-white hover:bg-white/20"
              >
                <Undo2 className="h-3 w-3" />
                Undo
              </button>
              <button
                type="button"
                onClick={() => {
                  setVertices([]);
                  try {
                    localStorage.removeItem('rice_saved_plot_v1');
                  } catch {}
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-rose-400/30 bg-rose-500/15 px-2 py-1 text-[11px] text-rose-200 hover:bg-rose-500/25"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            className={`h-[430px] w-full ${tapToAdd ? 'cursor-crosshair' : 'cursor-grab'}`}
          />
        </div>

        {/* Geodesic Measurements & Cross-Platform Sync */}
        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Measured GPS Parcel Area
            </div>
            <div className="mt-1 font-mono text-3xl font-semibold text-slate-950 tabular-nums">
              {metrics.acres} Acres
            </div>
            <div className="mt-1 font-mono text-xs text-slate-600 tabular-nums">
              {metrics.hectares} ha · {metrics.guntas} guntas · {metrics.cents} cents ·{' '}
              {metrics.sqMeters.toLocaleString('en-IN')} m²
            </div>

            <div className="mt-3 space-y-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-700 tabular-nums">
              <div>Fence / Drip Perimeter: {metrics.perimeterM} m</div>
              {metrics.centroid && (
                <div>
                  Centroid: {metrics.centroid[0].toFixed(5)}°N, {metrics.centroid[1].toFixed(5)}°E
                </div>
              )}
              <div className="text-emerald-800">
                Spray Tank Volume (200L/ac): {Math.round(metrics.acres * 200).toLocaleString('en-IN')} L (
                {Math.max(1, Math.ceil((metrics.acres * 200) / 16))} × 16L tanks)
              </div>
            </div>

            {/* Land Partitioning */}
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Plot Sub-Zone Allocation (100%)
              </div>
              <div className="flex items-center justify-between">
                <span>Main Crop Bed ({cropZonePct}%)</span>
                <span className="font-mono font-semibold tabular-nums">
                  {((metrics.acres * cropZonePct) / 100).toFixed(2)} ac
                </span>
              </div>
              <input
                type="range"
                min={65}
                max={92}
                value={cropZonePct}
                onChange={(e) => onPartitionChange(Number(e.target.value))}
                className="w-full accent-[#0A3B1E]"
              />
              <div className="flex justify-between text-[11px] text-slate-600 tabular-nums">
                <span>Farm Pond ({pondZonePct}%)</span>
                <span>Micro-Cold / Solar Pad ({coldPadPct}%)</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => void syncPlotEverywhere()}
              disabled={metrics.acres <= 0}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0A3B1E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#082d17] disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Sync Map Plot &amp; Location to RICE OS</span>
            </button>

            <button
              type="button"
              onClick={exportGeoJson}
              disabled={vertices.length < 3}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-emerald-700" />
              <span>Export Real GPS GeoJSON</span>
            </button>

            {syncMessage && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-[11px] text-emerald-950">
                {syncMessage}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
