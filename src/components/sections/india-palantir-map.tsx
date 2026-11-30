'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import 'leaflet/dist/leaflet.css';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface HubWeather {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipMmNow: number;
  et0MmDay: number;
  rain3dMm: number;
}

interface AgriHub {
  id: string;
  name: string;
  state: string;
  lat: number;
  lon: number;
  primaryCrops: string[];
  mandiName: string;
  modalPricePerQ: number;
  soilType: string;
  ndviBaseline: number;
  activeFpos: number;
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

type BaseLayerKey = 'dark' | 'osm' | 'satellite' | 'terrain';

const TILE_LAYERS: Record<BaseLayerKey, { label: string; url: string; attribution: string }> = {
  dark: {
    label: 'Tactical Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
  osm: {
    label: 'OpenStreetMap',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    label: 'ESRI Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap',
  },
};

export default function IndiaPalantirMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const hubLayerGroupRef = useRef<any>(null);
  const osmLayerGroupRef = useRef<any>(null);

  const [hubs, setHubs] = useState<AgriHub[]>([]);
  const [selectedHub, setSelectedHub] = useState<AgriHub | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [baseLayer, setBaseLayer] = useState<BaseLayerKey>('dark');
  const [showCatchmentRings, setShowCatchmentRings] = useState(true);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherStatus, setWeatherStatus] = useState<string>('Connecting...');

  const [osmPois, setOsmPois] = useState<OsmPoi[]>([]);
  const [loadingOsm, setLoadingOsm] = useState(false);
  const [osmStatus, setOsmStatus] = useState<string>('Ready to scan');

  // 1. Fetch live Open-Meteo data across India
  const fetchIndiaTelemetry = async () => {
    setLoadingWeather(true);
    try {
      const res = await fetch('/api/india-weather');
      const data = await res.json();
      if (Array.isArray(data.hubs) && data.hubs.length > 0) {
        setHubs(data.hubs);
        setSelectedHub((prev) => {
          if (!prev) return data.hubs[0];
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

  // 2. Scan OpenStreetMap Overpass around selected hub or map center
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
            ? 'Overpass busy — retry in 5s'
            : '0 matching POIs in 25km'
        );
      }
    } catch {
      setOsmStatus('OSM scan failed');
    } finally {
      setLoadingOsm(false);
    }
  };

  // 3. Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [21.1458, 79.0882],
        zoom: 5,
        zoomControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const tile = L.tileLayer(TILE_LAYERS.dark.url, {
        attribution: TILE_LAYERS.dark.attribution,
        maxZoom: 18,
      }).addTo(map);

      tileLayerRef.current = tile;
      hubLayerGroupRef.current = L.layerGroup().addTo(map);
      osmLayerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    })();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 4. Switch base tile layer dynamically
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    (async () => {
      const L = (await import('leaflet')).default;
      if (tileLayerRef.current) {
        map.removeLayer(tileLayerRef.current);
      }
      const cfg = TILE_LAYERS[baseLayer];
      tileLayerRef.current = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: 18,
      }).addTo(map);
      tileLayerRef.current.bringToBack();
    })();
  }, [baseLayer]);

  // 5. Render Agri Hubs & Catchment Rings on Leaflet
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = hubLayerGroupRef.current;
    if (!map || !group || hubs.length === 0) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();

      hubs.forEach((hub) => {
        const isSelected = selectedHub?.id === hub.id;
        const color =
          hub.weather.et0MmDay > 4.5 && hub.weather.rain3dMm < 5
            ? '#D97706'
            : '#10B981';

        if (showCatchmentRings) {
          L.circle([hub.lat, hub.lon], {
            radius: 55000,
            color,
            weight: isSelected ? 2 : 1,
            opacity: isSelected ? 0.85 : 0.4,
            fillColor: color,
            fillOpacity: isSelected ? 0.16 : 0.06,
          }).addTo(group);
        }

        const marker = L.circleMarker([hub.lat, hub.lon], {
          radius: isSelected ? 9 : 6,
          color: isSelected ? '#FDE047' : '#FFFFFF',
          weight: isSelected ? 2.5 : 1.5,
          fillColor: color,
          fillOpacity: 0.95,
        }).addTo(group);

        marker.bindTooltip(
          `<div style="font-family:Inter,sans-serif;font-size:12px;">
            <strong>${hub.name}</strong> (${hub.state})<br/>
            <span>${hub.weather.temperatureC}°C · ET₀ ${hub.weather.et0MmDay} mm/d · ${hub.mandiName}</span>
          </div>`,
          { direction: 'top', offset: [0, -6] }
        );

        marker.on('click', () => {
          setSelectedHub(hub);
          map.flyTo([hub.lat, hub.lon], 9, { duration: 1.1 });
        });
      });
    })();
  }, [hubs, selectedHub, showCatchmentRings]);

  // 6. Render scanned OSM Overpass POIs
  useEffect(() => {
    const group = osmLayerGroupRef.current;
    if (!group) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();

      const catColor: Record<OsmPoi['category'], string> = {
        marketplace: '#F59E0B',
        warehouse: '#38BDF8',
        agrarian: '#A3E635',
        water: '#0EA5E9',
      };

      osmPois.forEach((poi) => {
        const marker = L.circleMarker([poi.lat, poi.lon], {
          radius: 5,
          color: '#090D0B',
          weight: 1,
          fillColor: catColor[poi.category],
          fillOpacity: 0.9,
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
  }, [osmPois]);

  const filteredHubs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return hubs;
    return hubs.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q) ||
        h.primaryCrops.some((c) => c.toLowerCase().includes(q))
    );
  }, [hubs, searchQuery]);

  const handleSelectHub = (hub: AgriHub) => {
    setSelectedHub(hub);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([hub.lat, hub.lon], 9, { duration: 1.1 });
    }
  };

  const handleResetIndia = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([21.1458, 79.0882], 5, { duration: 1.0 });
    }
  };

  return (
    <section id="india-map" className="border-b border-border bg-[#07130E] py-14 text-zinc-100 md:py-20">
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
              <Radar className="h-4 w-4 stroke-[1.5]" />
              <span>All-India Geospatial Intelligence · Leaflet + OpenStreetMap + Open-Meteo</span>
            </div>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-white sm:text-4xl">
              National AgriTech Command Map
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              Live meteorological telemetry across 12 Indian agro-climatic hubs paired with on-demand OpenStreetMap Overpass infrastructure scanning.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-300">
              {weatherStatus}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={fetchIndiaTelemetry}
              disabled={loadingWeather}
              className="border-zinc-700 bg-zinc-900 text-xs text-zinc-200 hover:bg-zinc-800"
            >
              <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loadingWeather ? 'animate-spin' : ''}`} />
              Refresh Live Feed
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleResetIndia}
              className="border-zinc-700 bg-zinc-900 text-xs text-zinc-200 hover:bg-zinc-800"
            >
              <Compass className="mr-1.5 h-3.5 w-3.5" />
              All India
            </Button>
          </div>
        </div>

        {/* Main Palantir Console Grid */}
        <div className="mt-8 grid overflow-hidden rounded-2xl border border-zinc-800 bg-[#0A1912] lg:grid-cols-12">
          {/* Left Sidebar: Search & Node List */}
          <div className="flex max-h-[620px] flex-col border-b border-zinc-800 lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="border-b border-zinc-800 p-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search district, state, or crop..."
                  className="border-zinc-700 bg-zinc-900/90 pl-9 text-xs text-zinc-100 placeholder:text-zinc-500"
                />
              </div>

              {/* Base Layer Switcher */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(Object.keys(TILE_LAYERS) as BaseLayerKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBaseLayer(key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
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

            {/* Selected Hub Telemetry Inspector */}
            {selectedHub && (
              <div className="border-b border-zinc-800 bg-[#0D2118] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-emerald-400">{selectedHub.state}</div>
                    <h3 className="text-base font-semibold text-white">{selectedHub.name}</h3>
                    <div className="text-xs text-zinc-400">
                      {selectedHub.soilType} · {selectedHub.activeFpos} FPOs
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => scanOsmOverpass(selectedHub.lat, selectedHub.lon, selectedHub.name)}
                    disabled={loadingOsm}
                    className="h-8 rounded-lg bg-amber-600 px-2.5 text-[11px] font-medium text-white hover:bg-amber-500"
                  >
                    <Layers className="mr-1 h-3.5 w-3.5" />
                    {loadingOsm ? 'Scanning...' : 'Scan OSM POIs'}
                  </Button>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-2">
                    <Thermometer className="mx-auto h-3.5 w-3.5 text-amber-400" />
                    <div className="mt-1 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.weather.temperatureC}°C
                    </div>
                    <div className="text-[10px] text-zinc-500">Temp</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-2">
                    <Droplets className="mx-auto h-3.5 w-3.5 text-cyan-400" />
                    <div className="mt-1 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.weather.et0MmDay} mm
                    </div>
                    <div className="text-[10px] text-zinc-500">ET₀/day</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-2">
                    <Wind className="mx-auto h-3.5 w-3.5 text-emerald-400" />
                    <div className="mt-1 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.weather.windKmh}
                    </div>
                    <div className="text-[10px] text-zinc-500">km/h</div>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-black/30 p-2">
                    <Satellite className="mx-auto h-3.5 w-3.5 text-emerald-400" />
                    <div className="mt-1 font-mono text-xs font-semibold text-white tabular-nums">
                      {selectedHub.ndviBaseline}
                    </div>
                    <div className="text-[10px] text-zinc-500">NDVI</div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>
                    Mandi: <strong className="text-zinc-200">{selectedHub.mandiName}</strong> (₹{selectedHub.modalPricePerQ}/q)
                  </span>
                  <span className="font-mono text-amber-400">{osmStatus}</span>
                </div>
              </div>
            )}

            {/* Hub List */}
            <div className="flex-1 divide-y divide-zinc-800/70 overflow-y-auto">
              {filteredHubs.map((hub) => {
                const isActive = selectedHub?.id === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => handleSelectHub(hub)}
                    className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                      isActive ? 'bg-emerald-950/60' : 'hover:bg-zinc-900/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin className={`h-3.5 w-3.5 ${isActive ? 'text-amber-400' : 'text-emerald-500'}`} />
                        <span className="text-xs font-semibold text-zinc-100">{hub.name}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400">
                        {hub.state} · {hub.primaryCrops.join(', ')}
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs tabular-nums">
                      <div className="text-emerald-400">{hub.weather.temperatureC}°C</div>
                      <div className="text-[10px] text-zinc-500">Rain 3d: {hub.weather.rain3dMm}mm</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Real Interactive Leaflet Map */}
          <div className="relative h-[520px] lg:col-span-8 lg:h-[620px]">
            <div ref={mapContainerRef} className="h-full w-full z-10" />

            {/* Map Legend Overlay */}
            <div className="pointer-events-auto absolute left-4 top-4 z-[400] flex flex-wrap items-center gap-3 rounded-xl border border-zinc-700/80 bg-[#07130E]/90 px-3 py-2 text-[11px] text-zinc-300 backdrop-blur-md">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showCatchmentRings}
                  onChange={(e) => setShowCatchmentRings(e.target.checked)}
                  className="rounded border-zinc-600 bg-zinc-900 text-emerald-500"
                />
                <span>55km Catchment Rings</span>
              </label>
              <span className="flex items-center gap-1">
                <Store className="h-3 w-3 text-amber-400" />
                <span>OSM Market</span>
              </span>
              <span className="flex items-center gap-1">
                <Warehouse className="h-3 w-3 text-sky-400" />
                <span>OSM Warehouse</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
