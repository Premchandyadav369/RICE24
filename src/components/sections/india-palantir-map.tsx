'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import {
  Satellite,
  Layers,
  Search,
  RefreshCw,
  Droplets,
  Wind,
  Thermometer,
  Radar,
  MapPin,
  Store,
  Warehouse,
  Compass,
  Sprout,
  PenTool,
  Route,
  Users,
  Trash2,
  LocateFixed,
  Bookmark,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { resolveBestBrowserLocation } from '@/lib/browser-location';
import type { SharedPlotContext } from '@/types/rice-context';

interface HubWeather {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipMmNow: number;
  et0MmDay: number;
  rain5dMm: number;
  soilMoisturePct: number;
}

interface AgriHub {
  id: string;
  name: string;
  state: string;
  zone: string;
  lat: number;
  lon: number;
  primaryCrops: string[];
  mandiName: string;
  commodity: string;
  modalPricePerQ: number;
  arrivalsTonnes: number;
  soilType: string;
  soilPh: number;
  ndviBaseline: number;
  activeFpos: number;
  coldStorageMt: number;
  live: boolean;
  source: string;
  fetchedAt: string;
  weather: HubWeather;
}

interface OsmPoi {
  id: string;
  name: string;
  category: 'marketplace' | 'warehouse' | 'agrarian' | 'water';
  lat: number;
  lon: number;
}

interface RouteResult {
  distanceKm: number;
  durationMin: number;
  haulageCostPerQ: number;
  source: string;
  coordinates: [number, number][];
}

type BaseLayerKey = 'osm' | 'satellite' | 'voyager' | 'dark';

const TILE_LAYERS: Record<BaseLayerKey, { label: string; url: string; attribution: string; maxNativeZoom?: number }> = {
  osm: {
    label: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxNativeZoom: 19,
  },
  satellite: {
    label: 'Google / ESRI Satellite',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Imagery',
    maxNativeZoom: 20,
  },
  voyager: {
    label: 'Clean Light',
    url: 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    maxNativeZoom: 19,
  },
  dark: {
    label: 'Tactical Dark',
    url: 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    maxNativeZoom: 19,
  },
};

const INDIA_AGRO_BELTS: { name: string; color: string; coords: [number, number][] }[] = [
  {
    name: 'Indo-Gangetic Rice-Wheat Belt',
    color: '#16A34A',
    coords: [
      [31.5, 74.8],
      [30.2, 78.2],
      [27.2, 83.5],
      [25.2, 88.2],
      [23.0, 88.4],
      [24.5, 84.0],
      [26.5, 79.0],
      [29.5, 75.0],
    ],
  },
  {
    name: 'Deccan & Rayalaseema Horticulture Belt',
    color: '#D97706',
    coords: [
      [19.8, 73.5],
      [19.5, 79.5],
      [16.5, 80.6],
      [13.0, 79.2],
      [13.4, 77.2],
      [15.8, 74.4],
    ],
  },
  {
    name: 'Cauvery & East Coast Delta',
    color: '#0284C7',
    coords: [
      [16.5, 81.8],
      [14.2, 80.1],
      [10.8, 79.8],
      [10.5, 78.6],
      [13.1, 79.8],
      [16.0, 80.5],
    ],
  },
];

// Spherical polygon area in square meters (Shoelace on projected meters)
function computePolygonMetrics(points: [number, number][]) {
  if (points.length < 3) return { acres: 0, hectares: 0, perimeterM: 0 };
  const R = 6378137;
  const lat0 = (points[0][0] * Math.PI) / 180;
  const proj = points.map(([lat, lon]) => [
    ((lon * Math.PI) / 180) * R * Math.cos(lat0),
    ((lat * Math.PI) / 180) * R,
  ]);
  let area = 0;
  let perimeterM = 0;
  for (let i = 0; i < proj.length; i++) {
    const [x1, y1] = proj[i];
    const [x2, y2] = proj[(i + 1) % proj.length];
    area += x1 * y2 - x2 * y1;
    perimeterM += Math.hypot(x2 - x1, y2 - y1);
  }
  const sqMeters = Math.abs(area) / 2;
  return {
    acres: Number((sqMeters / 4046.8564).toFixed(2)),
    hectares: Number((sqMeters / 10000).toFixed(2)),
    perimeterM: Math.round(perimeterM),
  };
}

export default function IndiaPalantirMap({
  onContextChange,
}: {
  onContextChange?: (ctx: SharedPlotContext) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const beltLayerGroupRef = useRef<any>(null);
  const hubLayerGroupRef = useRef<any>(null);
  const osmLayerGroupRef = useRef<any>(null);
  const drawLayerGroupRef = useRef<any>(null);
  const routeLayerGroupRef = useRef<any>(null);

  const [hubs, setHubs] = useState<AgriHub[]>([]);
  const [selectedHub, setSelectedHub] = useState<AgriHub | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [baseLayer, setBaseLayer] = useState<BaseLayerKey>('osm');
  const [mapReady, setMapReady] = useState<boolean>(false);
  const suppressClickUntilRef = useRef<number>(0);
  const shouldSyncContextRef = useRef<boolean>(false);
  const [showCatchmentRings, setShowCatchmentRings] = useState(true);
  const [showAgroBelts, setShowAgroBelts] = useState(true);
  const [fpoMode, setFpoMode] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherStatus, setWeatherStatus] = useState<string>('Connecting...');

  const [osmPois, setOsmPois] = useState<OsmPoi[]>([]);
  const [loadingOsm, setLoadingOsm] = useState(false);
  const [osmStatus, setOsmStatus] = useState<string>('Ready to scan');

  // Plot drawing state
  const [drawMode, setDrawMode] = useState(false);
  const [plotPoints, setPlotPoints] = useState<[number, number][]>([]);
  const drawModeRef = useRef(false);
  drawModeRef.current = drawMode;

  // OSRM route state
  const [routeInfo, setRouteInfo] = useState<RouteResult | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const fetchIndiaTelemetry = async () => {
    setLoadingWeather(true);
    try {
      const res = await fetch('/api/india-weather');
      const data = await res.json();
      if (Array.isArray(data.hubs) && data.hubs.length > 0) {
        setHubs(data.hubs);
        setSelectedHub((prev) => {
          if (!prev) return data.hubs[0];
          if (prev.id === 'gps-live' || prev.id.startsWith('custom-')) return prev;
          return data.hubs.find((h: AgriHub) => h.id === prev.id) || data.hubs[0];
        });
        setWeatherStatus(data.status === 'live' ? 'Open-Meteo Live' : 'Baseline Cache');
      }
    } catch {
      setWeatherStatus('Offline Cache');
    } finally {
      setLoadingWeather(false);
    }
  };

  useEffect(() => {
    fetchIndiaTelemetry();
  }, []);

  const scanOsmOverpass = async (lat: number, lon: number, label: string) => {
    setLoadingOsm(true);
    setOsmStatus(`Scanning OSM around ${label}...`);
    try {
      const res = await fetch(`/api/india-osm?lat=${lat}&lon=${lon}&radius=25000`);
      const data = await res.json();
      if (Array.isArray(data.pois)) {
        setOsmPois(data.pois);
        setOsmStatus(
          data.count > 0
            ? `${data.count} OSM nodes mapped`
            : data.status === 'rate_limited'
            ? 'Overpass busy — retry'
            : '0 POIs in 25km'
        );
      }
    } catch {
      setOsmStatus('OSM scan failed');
    } finally {
      setLoadingOsm(false);
    }
  };

  const fetchOsrmRouteToHub = async (hub: AgriHub) => {
    setLoadingRoute(true);
    try {
      const fromLat = plotPoints.length > 0 ? plotPoints[0][0] : hub.lat + 0.14;
      const fromLon = plotPoints.length > 0 ? plotPoints[0][1] : hub.lon - 0.12;
      const res = await fetch(
        `/api/osrm-route?fromLat=${fromLat}&fromLon=${fromLon}&toLat=${hub.lat}&toLon=${hub.lon}`
      );
      const data = await res.json();
      if (Array.isArray(data.coordinates)) {
        setRouteInfo(data);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([hub.lat, hub.lon], 10, { duration: 1.0 });
        }
      }
    } finally {
      setLoadingRoute(false);
    }
  };

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    let cancelled = false;
    let resizeObs: ResizeObserver | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [13.28, 78.75],
        zoom: 9,
        maxZoom: 21,
        doubleClickZoom: false,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const tile = L.tileLayer(TILE_LAYERS.osm.url, {
        attribution: TILE_LAYERS.osm.attribution,
        maxZoom: 18,
      }).addTo(map);

      tileLayerRef.current = tile;
      beltLayerGroupRef.current = L.layerGroup().addTo(map);
      hubLayerGroupRef.current = L.layerGroup().addTo(map);
      osmLayerGroupRef.current = L.layerGroup().addTo(map);
      drawLayerGroupRef.current = L.layerGroup().addTo(map);
      routeLayerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setMapReady(true);

      map.on('click', (e: any) => {
        if (!drawModeRef.current) return;
        if (Date.now() < suppressClickUntilRef.current) return;
        const { lat, lng } = e.latlng;
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        shouldSyncContextRef.current = true;
        setPlotPoints((prev) => [...prev, [+lat.toFixed(6), +lng.toFixed(6)]]);
      });

      setTimeout(() => map.invalidateSize(), 250);
      setTimeout(() => map.invalidateSize(), 600);

      resizeObs = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObs.observe(mapContainerRef.current);
    })();

    return () => {
      cancelled = true;
      setMapReady(false);
      if (resizeObs) resizeObs.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerRef.current = null;
        beltLayerGroupRef.current = null;
        hubLayerGroupRef.current = null;
        osmLayerGroupRef.current = null;
        drawLayerGroupRef.current = null;
        routeLayerGroupRef.current = null;
      }
    };
  }, []);

  // Switch base tile layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !mapReady) return;

    (async () => {
      const L = (await import('leaflet')).default;
      if (tileLayerRef.current) {
        map.removeLayer(tileLayerRef.current);
      }
      const cfg = TILE_LAYERS[baseLayer];
      const nextTile = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxNativeZoom: cfg.maxNativeZoom ?? 19,
        maxZoom: 21,
      }).addTo(map);
      nextTile.on('tileerror', () => {
        if (baseLayer === 'satellite') {
          setBaseLayer('osm');
        }
      });
      tileLayerRef.current = nextTile;
      tileLayerRef.current.bringToBack();
    })();
  }, [baseLayer, mapReady]);

  // Agro-climatic belts (non-interactive so plotting clicks always reach the map)
  useEffect(() => {
    const group = beltLayerGroupRef.current;
    if (!group || !mapReady) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();
      if (!showAgroBelts) return;

      INDIA_AGRO_BELTS.forEach((belt) => {
        L.polygon(belt.coords, {
          interactive: false,
          color: belt.color,
          weight: 1.5,
          dashArray: '4 4',
          fillColor: belt.color,
          fillOpacity: 0.08,
        }).addTo(group);
      });
    })();
  }, [showAgroBelts, mapReady]);

  // 24 Agri Hubs & Catchment Rings
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = hubLayerGroupRef.current;
    if (!map || !group || !mapReady || hubs.length === 0) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();

      hubs.forEach((hub) => {
        const isSelected = selectedHub?.id === hub.id;
        const color =
          hub.weather.et0MmDay > 4.5 && hub.weather.rain5dMm < 5
            ? '#D97706'
            : '#0F5132';

        if (showCatchmentRings) {
          L.circle([hub.lat, hub.lon], {
            interactive: false,
            radius: 55000,
            color,
            weight: isSelected ? 2 : 1,
            opacity: isSelected ? 0.9 : 0.45,
            fillColor: color,
            fillOpacity: isSelected ? 0.2 : 0.07,
          }).addTo(group);
        }

        const marker = L.circleMarker([hub.lat, hub.lon], {
          radius: isSelected ? 10 : 7,
          color: isSelected ? '#F59E0B' : '#FFFFFF',
          weight: isSelected ? 3 : 2,
          fillColor: isSelected ? '#10B981' : color,
          fillOpacity: 1,
        }).addTo(group);

        marker.bindTooltip(
          `<div style="font-family:Inter,sans-serif;font-size:12px;">
            <strong>${hub.name}</strong> (${hub.state})<br/>
            <span>${hub.weather.temperatureC}°C · Soil ${hub.weather.soilMoisturePct}% · ${hub.commodity} ₹${hub.modalPricePerQ}/q</span>
          </div>`,
          { direction: 'top', offset: [0, -6] }
        );

        marker.on('click', (ev: any) => {
          if (drawModeRef.current) return;
          L.DomEvent.stopPropagation(ev);
          shouldSyncContextRef.current = true;
          setSelectedHub(hub);
          map.flyTo([hub.lat, hub.lon], 9, { duration: 1.0 });
        });
      });
    })();
  }, [hubs, selectedHub, showCatchmentRings, mapReady]);

  // OSM Overpass POIs
  useEffect(() => {
    const group = osmLayerGroupRef.current;
    if (!group || !mapReady) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();

      const catColor: Record<OsmPoi['category'], string> = {
        marketplace: '#F59E0B',
        warehouse: '#0284C7',
        agrarian: '#16A34A',
        water: '#0EA5E9',
      };

      osmPois.forEach((poi) => {
        const marker = L.circleMarker([poi.lat, poi.lon], {
          radius: 5,
          color: '#FFFFFF',
          weight: 1.5,
          fillColor: catColor[poi.category],
          fillOpacity: 0.95,
        }).addTo(group);

        marker.bindPopup(
          `<div style="font-family:Inter,sans-serif;font-size:12px;color:#111;">
            <strong>${poi.name}</strong><br/>
            <span style="text-transform:capitalize;">OSM ${poi.category}</span><br/>
            <span style="font-family:monospace;font-size:11px;">${poi.lat.toFixed(4)}, ${poi.lon.toFixed(4)}</span>
          </div>`
        );
      });
    })();
  }, [osmPois, mapReady]);

  // Drawn Plot Polygon rendering + Draggable Corners
  useEffect(() => {
    const group = drawLayerGroupRef.current;
    if (!group || !mapReady) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();
      if (plotPoints.length === 0) return;

      if (plotPoints.length >= 3) {
        L.polygon(plotPoints, {
          interactive: false,
          color: '#F59E0B',
          weight: 2.5,
          fillColor: '#10B981',
          fillOpacity: 0.25,
        }).addTo(group);
      } else if (plotPoints.length === 2) {
        L.polyline(plotPoints, { interactive: false, color: '#F59E0B', weight: 2, dashArray: '4 4' }).addTo(group);
      }

      plotPoints.forEach((pt, idx) => {
        const pin = L.marker(pt, {
          draggable: true,
          title: `Corner P${idx + 1} — Drag to reshape`,
          icon: L.divIcon({
            className: 'rice-gis-vertex',
            html: `<div style="display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:9999px;background:#F59E0B;border:2px solid #FFFFFF;color:#091912;font-family:monospace;font-size:9px;font-weight:700;cursor:grab;box-shadow:0 1px 4px rgba(0,0,0,0.5);">P${idx + 1}</div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          }),
        }).addTo(group);

        pin.on('dragstart', () => {
          suppressClickUntilRef.current = Date.now() + 350;
        });

        pin.on('dragend', (ev: any) => {
          suppressClickUntilRef.current = Date.now() + 350;
          shouldSyncContextRef.current = true;
          const ll = ev.target.getLatLng();
          setPlotPoints((prev) =>
            prev.map((item, i) => (i === idx ? [+ll.lat.toFixed(6), +ll.lng.toFixed(6)] : item))
          );
        });

        pin.on('click', (ev: any) => {
          L.DomEvent.stopPropagation(ev);
          suppressClickUntilRef.current = Date.now() + 350;
        });

        pin.on('dblclick contextmenu', (ev: any) => {
          L.DomEvent.stopPropagation(ev);
          L.DomEvent.preventDefault(ev);
          suppressClickUntilRef.current = Date.now() + 450;
          shouldSyncContextRef.current = true;
          setPlotPoints((prev) => prev.filter((_, i) => i !== idx));
        });
      });
    })();
  }, [plotPoints, mapReady]);

  // OSRM Route Polyline rendering
  useEffect(() => {
    const group = routeLayerGroupRef.current;
    if (!group || !mapReady) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();
      if (!routeInfo || routeInfo.coordinates.length < 2) return;

      L.polyline(routeInfo.coordinates, {
        color: '#38BDF8',
        weight: 4,
        opacity: 0.9,
      }).addTo(group);

      L.circleMarker(routeInfo.coordinates[0], {
        radius: 6,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#38BDF8',
        fillOpacity: 1,
      })
        .bindTooltip('Farm Pickup Point', { permanent: false })
        .addTo(group);
    })();
  }, [routeInfo, mapReady]);

  const plotMetrics = useMemo(() => computePolygonMetrics(plotPoints), [plotPoints]);

  // Sync active hub + drawn plot to SharedPlotContext ONLY on explicit user plot/hub interaction
  useEffect(() => {
    if (!selectedHub || !onContextChange || !shouldSyncContextRef.current) return;
    shouldSyncContextRef.current = false;
    onContextChange({
      hubId: selectedHub.id,
      hubName: selectedHub.name,
      state: selectedHub.state,
      lat: plotPoints.length >= 3 ? plotPoints[0][0] : selectedHub.lat,
      lon: plotPoints.length >= 3 ? plotPoints[0][1] : selectedHub.lon,
      acres: plotMetrics.acres > 0 ? plotMetrics.acres : 2.4,
      soilType: selectedHub.soilType,
      soilPh: selectedHub.soilPh,
      crop: selectedHub.commodity,
      mandiName: selectedHub.mandiName,
      modalPricePerQ: selectedHub.modalPricePerQ,
      rain5dMm: selectedHub.weather.rain5dMm,
      et0MmDay: selectedHub.weather.et0MmDay,
    });
  }, [selectedHub, plotPoints, plotMetrics.acres, onContextChange]);

  const filteredHubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return hubs;
    return hubs.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q) ||
        h.primaryCrops.some((c) => c.toLowerCase().includes(q)) ||
        h.commodity.toLowerCase().includes(q)
    );
  }, [hubs, searchQuery]);

  const handleSelectHub = (hub: AgriHub) => {
    shouldSyncContextRef.current = true;
    setSelectedHub(hub);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([hub.lat, hub.lon], 9, { duration: 1.0 });
    }
  };

  const handleResetIndia = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([21.1458, 79.0882], 5, { duration: 1.0 });
    }
  };

  const handleZoomPalamaner = () => {
    const pal = hubs.find((h) => h.id === 'palamaner') || hubs[0];
    if (pal) {
      shouldSyncContextRef.current = true;
      setSelectedHub(pal);
    }
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([13.2008, 78.7458], 10, { duration: 1.0 });
    }
  };

  const [pinQuery, setPinQuery] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const { toast } = useToast();

  // Restore saved plot polygon from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('rice_saved_plot_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validPoints = parsed.filter(
            (pt): pt is [number, number] =>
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
          if (validPoints.length >= 3) {
            setPlotPoints(validPoints);
          } else {
            localStorage.removeItem('rice_saved_plot_v1');
          }
        } else {
          localStorage.removeItem('rice_saved_plot_v1');
        }
      }
    } catch {
      try {
        localStorage.removeItem('rice_saved_plot_v1');
      } catch {}
    }
  }, []);

  const handleSavePlot = () => {
    if (plotPoints.length < 3) return;
    try {
      localStorage.setItem('rice_saved_plot_v1', JSON.stringify(plotPoints));
      toast({
        title: 'Plot Saved to Device',
        description: `${plotMetrics.acres} acres (${plotMetrics.hectares} ha) saved for offline & return visits.`,
      });
    } catch {
      // ignore
    }
  };

  const buildCustomHub = (
    id: string,
    name: string,
    state: string,
    lat: number,
    lon: number,
    data: any
  ): AgriHub => ({
    id,
    name,
    state,
    zone: data?.icar?.zone || 'All-India Agro Zone',
    lat,
    lon,
    primaryCrops: data?.icar?.kharif || ['Tomato', 'Paddy', 'Groundnut'],
    mandiName: `APMC near ${name.split(',')[0]}`,
    commodity: data?.icar?.kharif?.[0] || 'Tomato',
    modalPricePerQ: 3120,
    arrivalsTonnes: 180,
    soilType: data?.icar?.soilOrder || 'Regional Soil',
    soilPh: 6.7,
    ndviBaseline: 0.76,
    activeFpos: 12,
    coldStorageMt: 2400,
    live: true,
    source: data?.source || 'Live GPS + Open-Meteo',
    fetchedAt: new Date().toISOString(),
    weather: {
      temperatureC: data?.current?.tempC ?? 27,
      humidityPct: data?.current?.humidityPct ?? 64,
      windKmh: data?.current?.windKmh ?? 10,
      precipMmNow: 0,
      et0MmDay: data?.current?.avgEt0 ?? 4.1,
      rain5dMm: data?.current?.totalRain7d ?? 15,
      soilMoisturePct: data?.current?.soilMoisturePct ?? 26,
    },
  });

  const handleUseMyGps = async () => {
    setGpsLoading(true);
    try {
      const loc = await resolveBestBrowserLocation();
      const res = await fetch(`/api/india-geocode?lat=${loc.lat}&lon=${loc.lon}`);
      const data = await res.json();
      const locationName =
        data.locationLabel ||
        data.displayName?.split(',').slice(0, 3).join(', ') ||
        `Farm (${loc.lat.toFixed(4)}°N, ${loc.lon.toFixed(4)}°E)`;
      const stateName = data.state || 'India';

      // Drop starter 4-corner plot right on locked coordinate so user can immediately stretch corners
      const dLat = 0.00045;
      const dLon = 0.00055;
      setPlotPoints([
        [+(loc.lat + dLat).toFixed(6), +(loc.lon - dLon).toFixed(6)],
        [+(loc.lat + dLat).toFixed(6), +(loc.lon + dLon).toFixed(6)],
        [+(loc.lat - dLat).toFixed(6), +(loc.lon + dLon).toFixed(6)],
        [+(loc.lat - dLat).toFixed(6), +(loc.lon - dLon).toFixed(6)],
      ]);

      setBaseLayer('satellite');
      if (mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([loc.lat, loc.lon], loc.mode === 'ip-fallback' ? 14 : 17, { duration: 1.0 });
      }

      const customHub = buildCustomHub('gps-live', locationName, stateName, loc.lat, loc.lon, data);
      shouldSyncContextRef.current = true;
      setSelectedHub(customHub);
      scanOsmOverpass(loc.lat, loc.lon, locationName);
      toast({
        title: `${loc.mode === 'ip-fallback' ? 'Approx IP Mapped' : 'GPS Mapped'}: ${locationName}`,
        description:
          loc.warning ||
          `${loc.lat.toFixed(5)}°N, ${loc.lon.toFixed(5)}°E (±${loc.accuracyM}m) · Drag P1–P4 pins on satellite to mark exact bunds.`,
      });
    } catch {
      toast({
        title: 'Location Error',
        description: 'Could not determine location. Search your village or PIN code below.',
        variant: 'destructive',
      });
    } finally {
      setGpsLoading(false);
    }
  };

  const handlePinLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinQuery.trim()) return;
    setPinLoading(true);
    try {
      const res = await fetch(`/api/india-geocode?q=${encodeURIComponent(pinQuery)}`);
      const data = await res.json();
      if (Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lon))) {
        const lat = Number(data.lat);
        const lon = Number(data.lon);
        const locationName =
          data.locationLabel ||
          data.displayName?.split(',').slice(0, 3).join(', ') ||
          pinQuery.trim();
        const customHub = buildCustomHub(
          `custom-${pinQuery.trim()}`,
          locationName,
          data.state || 'India',
          lat,
          lon,
          data
        );
        shouldSyncContextRef.current = true;
        setSelectedHub(customHub);
        setBaseLayer('satellite');
        const dLat = 0.00045;
        const dLon = 0.00055;
        setPlotPoints([
          [+(lat + dLat).toFixed(6), +(lon - dLon).toFixed(6)],
          [+(lat + dLat).toFixed(6), +(lon + dLon).toFixed(6)],
          [+(lat - dLat).toFixed(6), +(lon + dLon).toFixed(6)],
          [+(lat - dLat).toFixed(6), +(lon - dLon).toFixed(6)],
        ]);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([lat, lon], 16, { duration: 1.0 });
        }
        scanOsmOverpass(lat, lon, locationName);
      } else {
        toast({
          title: 'PIN / Village Not Found',
          description: `Could not resolve "${pinQuery.trim()}". Try a 6-digit Indian PIN code or town name.`,
          variant: 'destructive',
        });
      }
    } finally {
      setPinLoading(false);
    }
  };

  const handlePresetPlot = () => {
    const center = mapInstanceRef.current?.getCenter?.();
    const baseLat = selectedHub ? selectedHub.lat : center?.lat ?? 13.2008;
    const baseLon = selectedHub ? selectedHub.lon : center?.lng ?? 78.7458;
    const poly: [number, number][] = [
      [+(baseLat + 0.0005).toFixed(6), +(baseLon - 0.0005).toFixed(6)],
      [+(baseLat + 0.0005).toFixed(6), +(baseLon + 0.0007).toFixed(6)],
      [+(baseLat - 0.0004).toFixed(6), +(baseLon + 0.0007).toFixed(6)],
      [+(baseLat - 0.0004).toFixed(6), +(baseLon - 0.0005).toFixed(6)],
    ];
    shouldSyncContextRef.current = true;
    setPlotPoints(poly);
    setBaseLayer('satellite');
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([baseLat, baseLon], 17, { duration: 1.0 });
    }
  };

  return (
    <div id="india-map" className="bg-[#07130E] p-4 text-zinc-100 sm:p-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
          <Radar className="h-4 w-4 stroke-[1.5]" />
          <span>All-India Agri Geospatial Command · OpenStreetMap + Open-Meteo + OSRM</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={fpoMode ? 'default' : 'outline'}
            onClick={() => setFpoMode(!fpoMode)}
            className={`h-8 text-xs ${
              fpoMode
                ? 'bg-amber-600 text-white hover:bg-amber-500'
                : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800'
            }`}
          >
            <Users className="mr-1.5 h-3.5 w-3.5" />
            {fpoMode ? 'FPO Cluster: ON' : 'FPO Mode'}
          </Button>

          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
            {weatherStatus}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={fetchIndiaTelemetry}
            disabled={loadingWeather}
            className="h-8 border-zinc-700 bg-zinc-900 text-xs text-zinc-200 hover:bg-zinc-800"
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loadingWeather ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleUseMyGps}
            disabled={gpsLoading}
            className="h-8 border-emerald-500/40 bg-emerald-950/60 text-xs text-emerald-200 hover:bg-emerald-900"
          >
            <LocateFixed className="mr-1.5 h-3.5 w-3.5 text-emerald-400" />
            {gpsLoading ? 'Locating...' : 'Use My GPS'}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleZoomPalamaner}
            className="h-8 border-sky-500/40 bg-sky-950/60 text-xs text-sky-200 hover:bg-sky-900"
          >
            <MapPin className="mr-1.5 h-3.5 w-3.5 text-sky-400" />
            Palamaner / Chittoor
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleResetIndia}
            className="h-8 border-zinc-700 bg-zinc-900 text-xs text-zinc-200 hover:bg-zinc-800"
          >
            <Compass className="mr-1.5 h-3.5 w-3.5" />
            All India
          </Button>
        </div>
      </div>

      <div className="mt-4 grid overflow-hidden rounded-xl border border-zinc-800 bg-[#0A1912] lg:grid-cols-12">
        {/* Left Sidebar */}
        <div className="flex max-h-[600px] flex-col border-b border-zinc-800 lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="border-b border-zinc-800 p-3.5 space-y-2">
            <form onSubmit={handlePinLookup} className="flex gap-1.5">
              <Input
                value={pinQuery}
                onChange={(e) => setPinQuery(e.target.value)}
                placeholder="Fly to ANY PIN / town in India (e.g. 517408)..."
                className="h-8 border-sky-700/50 bg-sky-950/40 text-xs text-zinc-100 placeholder:text-zinc-400"
              />
              <Button
                type="submit"
                size="sm"
                disabled={pinLoading}
                className="h-8 bg-sky-600 px-2.5 text-xs text-white hover:bg-sky-500"
              >
                {pinLoading ? '...' : 'Go'}
              </Button>
            </form>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter 24 hubs by district, state, crop..."
                className="border-zinc-700 bg-zinc-900/90 pl-9 text-xs text-zinc-100 placeholder:text-zinc-500"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(Object.keys(TILE_LAYERS) as BaseLayerKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBaseLayer(key)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                    baseLayer === key
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {TILE_LAYERS[key].label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Hub / FPO / Plot Inspector */}
          {selectedHub && (
            <div className="border-b border-zinc-800 bg-[#0D2118] p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-emerald-400">
                    {selectedHub.state} · {selectedHub.zone}
                  </div>
                  <h3 className="text-sm font-semibold text-white">{selectedHub.name}</h3>
                  <div className="text-[11px] text-zinc-400">
                    {selectedHub.soilType} (pH {selectedHub.soilPh}) · {selectedHub.activeFpos} FPOs
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    onClick={() => scanOsmOverpass(selectedHub.lat, selectedHub.lon, selectedHub.name)}
                    disabled={loadingOsm}
                    className="h-7 rounded-md bg-amber-600 px-2 text-[11px] font-medium text-white hover:bg-amber-500"
                  >
                    <Layers className="mr-1 h-3 w-3" />
                    {loadingOsm ? '...' : 'OSM'}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => fetchOsrmRouteToHub(selectedHub)}
                    disabled={loadingRoute}
                    className="h-7 rounded-md bg-sky-600 px-2 text-[11px] font-medium text-white hover:bg-sky-500"
                  >
                    <Route className="mr-1 h-3 w-3" />
                    {loadingRoute ? '...' : 'Route'}
                  </Button>
                </div>
              </div>

              {fpoMode ? (
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-black/30 p-2.5 text-xs">
                  <div className="font-semibold text-amber-300">
                    FPO Cluster Aggregation ({selectedHub.activeFpos} FPOs)
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono text-[11px]">
                    <div>
                      <div className="text-zinc-500">Members</div>
                      <div className="text-white">{(selectedHub.activeFpos * 185).toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div className="text-zinc-500">14d Harvest</div>
                      <div className="text-emerald-400">{selectedHub.arrivalsTonnes * 4} MT</div>
                    </div>
                    <div>
                      <div className="text-zinc-500">Cold Cap</div>
                      <div className="text-sky-300">{selectedHub.coldStorageMt.toLocaleString('en-IN')} MT</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-1.5">
                    <Thermometer className="mx-auto h-3 w-3 text-amber-400" />
                    <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.weather.temperatureC}°C
                    </div>
                    <div className="text-[10px] text-zinc-500">Temp</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-1.5">
                    <Droplets className="mx-auto h-3 w-3 text-cyan-400" />
                    <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.weather.soilMoisturePct}%
                    </div>
                    <div className="text-[10px] text-zinc-500">Soil H₂O</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-1.5">
                    <Wind className="mx-auto h-3 w-3 text-emerald-400" />
                    <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.weather.et0MmDay}mm
                    </div>
                    <div className="text-[10px] text-zinc-500">ET₀/d</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-1.5">
                    <Satellite className="mx-auto h-3 w-3 text-emerald-400" />
                    <div className="mt-0.5 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.ndviBaseline}
                    </div>
                    <div className="text-[10px] text-zinc-500">NDVI</div>
                  </div>
                </div>
              )}

              {/* OSRM Route Readout */}
              {routeInfo && (
                <div className="mt-2.5 flex items-center justify-between rounded-md border border-sky-500/30 bg-sky-950/40 px-2.5 py-1.5 font-mono text-[11px] text-sky-200">
                  <span>OSRM: {routeInfo.distanceKm} km ({routeInfo.durationMin} min)</span>
                  <span className="font-semibold text-amber-300">Haulage: ₹{routeInfo.haulageCostPerQ}/q</span>
                </div>
              )}

              {/* Drawn Plot Readout */}
              {plotPoints.length >= 3 && (
                <div className="mt-2 flex items-center justify-between rounded-md border border-emerald-500/30 bg-emerald-950/50 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200">
                  <span>Plot: {plotMetrics.acres} ac ({plotMetrics.hectares} ha)</span>
                  <span>ET₀: {Math.round(plotMetrics.acres * selectedHub.weather.et0MmDay * 7 * 4.05)} kL/wk</span>
                </div>
              )}

              <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400">
                <span>
                  <Sprout className="mr-1 inline h-3 w-3 text-emerald-400" />
                  {selectedHub.mandiName}: <strong className="text-amber-300">₹{selectedHub.modalPricePerQ}/q</strong>
                </span>
                <span className="font-mono text-amber-400">{osmStatus}</span>
              </div>
            </div>
          )}

          {/* Scrollable 16 Hubs List */}
          <div className="flex-1 divide-y divide-zinc-800/70 overflow-y-auto">
            {filteredHubs.map((hub) => {
              const isActive = selectedHub?.id === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => handleSelectHub(hub)}
                  className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left transition-colors ${
                    isActive ? 'bg-emerald-950/60' : 'hover:bg-zinc-900/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className={`h-3.5 w-3.5 ${isActive ? 'text-amber-400' : 'text-emerald-500'}`} />
                      <span className="text-xs font-semibold text-zinc-100">{hub.name}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      {hub.state} · {hub.primaryCrops.join(', ')}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs tabular-nums">
                    <div className="text-emerald-400">{hub.weather.temperatureC}°C</div>
                    <div className="text-[10px] text-zinc-500">5d rain: {hub.weather.rain5dMm}mm</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Real Leaflet Map Container */}
        <div className="relative h-[520px] lg:col-span-8 lg:h-[600px]">
          <div
            ref={mapContainerRef}
            style={{ height: '100%', width: '100%', minHeight: '520px' }}
            className={`z-10 bg-[#0B1F16] ${drawMode ? 'cursor-crosshair' : ''}`}
          />

          {/* Top Map Toolbar */}
          <div className="pointer-events-auto absolute left-3 right-3 top-3 z-[400] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-700/80 bg-[#07130E]/90 px-3 py-1.5 text-[11px] text-zinc-200 backdrop-blur-md">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showCatchmentRings}
                  onChange={(e) => setShowCatchmentRings(e.target.checked)}
                  className="rounded border-zinc-600 bg-zinc-900 text-emerald-500"
                />
                <span>55km Rings</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showAgroBelts}
                  onChange={(e) => setShowAgroBelts(e.target.checked)}
                  className="rounded border-zinc-600 bg-zinc-900 text-emerald-500"
                />
                <span>Agro-Belts</span>
              </label>
              <span className="hidden items-center gap-1 sm:flex">
                <Store className="h-3 w-3 text-amber-400" />
                <span>Market</span>
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <Warehouse className="h-3 w-3 text-sky-400" />
                <span>Depot</span>
              </span>
            </div>

            {/* Draw Plot Controls */}
            <div className="flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-[#07130E]/90 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setDrawMode(!drawMode)}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  drawMode ? 'bg-amber-600 text-white' : 'text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                <PenTool className="h-3 w-3" />
                <span>{drawMode ? 'Click Map Points...' : 'Draw Plot'}</span>
              </button>
              <button
                type="button"
                onClick={handlePresetPlot}
                className="rounded px-2 py-1 text-[11px] text-emerald-300 hover:bg-zinc-800"
              >
                Sample Plot
              </button>
              {plotPoints.length >= 3 && (
                <button
                  type="button"
                  onClick={handleSavePlot}
                  className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-emerald-600"
                  title="Save Plot to Device"
                >
                  <Bookmark className="h-3 w-3" />
                  <span>Save</span>
                </button>
              )}
              {plotPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    shouldSyncContextRef.current = true;
                    setPlotPoints((prev) => prev.slice(0, -1));
                  }}
                  className="rounded px-2 py-1 text-[11px] text-zinc-200 hover:bg-zinc-800"
                  title="Undo Last Corner"
                >
                  Undo
                </button>
              )}
              {plotPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    shouldSyncContextRef.current = true;
                    setPlotPoints([]);
                    try {
                      localStorage.removeItem('rice_saved_plot_v1');
                    } catch {}
                  }}
                  className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  title="Clear Plot"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
