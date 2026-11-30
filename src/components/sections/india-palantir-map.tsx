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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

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

type BaseLayerKey = 'osm' | 'satellite' | 'voyager' | 'dark';

const TILE_LAYERS: Record<BaseLayerKey, { label: string; url: string; attribution: string }> = {
  osm: {
    label: 'OpenStreetMap',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    label: 'ESRI Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
  voyager: {
    label: 'Clean Light',
    url: 'https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
  dark: {
    label: 'Tactical Dark',
    url: 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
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

export default function IndiaPalantirMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const beltLayerGroupRef = useRef<any>(null);
  const hubLayerGroupRef = useRef<any>(null);
  const osmLayerGroupRef = useRef<any>(null);

  const [hubs, setHubs] = useState<AgriHub[]>([]);
  const [selectedHub, setSelectedHub] = useState<AgriHub | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [baseLayer, setBaseLayer] = useState<BaseLayerKey>('osm');
  const [showCatchmentRings, setShowCatchmentRings] = useState(true);
  const [showAgroBelts, setShowAgroBelts] = useState(true);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherStatus, setWeatherStatus] = useState<string>('Connecting...');

  const [osmPois, setOsmPois] = useState<OsmPoi[]>([]);
  const [loadingOsm, setLoadingOsm] = useState(false);
  const [osmStatus, setOsmStatus] = useState<string>('Ready to scan');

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
        setWeatherStatus(data.status === 'live' ? 'Open-Meteo Live (No Key)' : 'Baseline Cache');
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
            ? 'Overpass busy — retry in 5s'
            : '0 POIs in 25km'
        );
      }
    } catch {
      setOsmStatus('OSM scan failed');
    } finally {
      setLoadingOsm(false);
    }
  };

  // Initialize Leaflet Map once with ResizeObserver so it never collapses to 0px
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    let cancelled = false;
    let resizeObs: ResizeObserver | null = null;

    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: [21.1458, 79.0882],
        zoom: 5,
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
      mapInstanceRef.current = map;

      setTimeout(() => map.invalidateSize(), 250);

      resizeObs = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObs.observe(mapContainerRef.current);
    })();

    return () => {
      cancelled = true;
      if (resizeObs) resizeObs.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Switch base tile layer dynamically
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

  // Render Agro-Climatic Belts
  useEffect(() => {
    const group = beltLayerGroupRef.current;
    if (!group) return;

    (async () => {
      const L = (await import('leaflet')).default;
      group.clearLayers();
      if (!showAgroBelts) return;

      INDIA_AGRO_BELTS.forEach((belt) => {
        L.polygon(belt.coords, {
          color: belt.color,
          weight: 1.5,
          dashArray: '4 4',
          fillColor: belt.color,
          fillOpacity: 0.08,
        })
          .bindTooltip(belt.name, { sticky: true })
          .addTo(group);
      });
    })();
  }, [showAgroBelts]);

  // Render 16 Agri Hubs & Catchment Rings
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
          hub.weather.et0MmDay > 4.5 && hub.weather.rain5dMm < 5
            ? '#D97706'
            : '#0F5132';

        if (showCatchmentRings) {
          L.circle([hub.lat, hub.lon], {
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

        marker.on('click', () => {
          setSelectedHub(hub);
          map.flyTo([hub.lat, hub.lon], 9, { duration: 1.0 });
        });
      });
    })();
  }, [hubs, selectedHub, showCatchmentRings]);

  // Render scanned OSM Overpass POIs
  useEffect(() => {
    const group = osmLayerGroupRef.current;
    if (!group) return;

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
  }, [osmPois]);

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

  return (
    <div id="india-map" className="bg-[#07130E] p-4 text-zinc-100 sm:p-5">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
          <Radar className="h-4 w-4 stroke-[1.5]" />
          <span>All-India Agri Geospatial Command · Zero-Key OpenStreetMap + Open-Meteo</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
        <div className="flex max-h-[580px] flex-col border-b border-zinc-800 lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="border-b border-zinc-800 p-3.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 16 districts, states, or crops..."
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

          {/* Active Hub Inspector */}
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
                <Button
                  size="sm"
                  onClick={() => scanOsmOverpass(selectedHub.lat, selectedHub.lon, selectedHub.name)}
                  disabled={loadingOsm}
                  className="h-7 rounded-md bg-amber-600 px-2.5 text-[11px] font-medium text-white hover:bg-amber-500"
                >
                  <Layers className="mr-1 h-3 w-3" />
                  {loadingOsm ? 'Scanning...' : 'Scan OSM'}
                </Button>
              </div>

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

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-300">
                <span>
                  <Sprout className="mr-1 inline h-3 w-3 text-emerald-400" />
                  {selectedHub.mandiName}: <strong className="text-amber-300">₹{selectedHub.modalPricePerQ}/q</strong>
                </span>
                <span className="font-mono text-[10px] text-zinc-400">
                  Cold Cap: {selectedHub.coldStorageMt.toLocaleString('en-IN')} MT
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
                <span>Arrivals: {selectedHub.arrivalsTonnes} t/day</span>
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

        {/* Right: Real Leaflet Map Container with explicit height */}
        <div className="relative h-[500px] lg:col-span-8 lg:h-[580px]">
          <div
            ref={mapContainerRef}
            style={{ height: '100%', width: '100%', minHeight: '500px' }}
            className="z-10 bg-[#0B1F16]"
          />

          {/* Overlay Controls */}
          <div className="pointer-events-auto absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-3 rounded-lg border border-zinc-700/80 bg-[#07130E]/90 px-3 py-1.5 text-[11px] text-zinc-200 backdrop-blur-md">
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
            <span className="flex items-center gap-1">
              <Store className="h-3 w-3 text-amber-400" />
              <span>Market</span>
            </span>
            <span className="flex items-center gap-1">
              <Warehouse className="h-3 w-3 text-sky-400" />
              <span>Depot</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
