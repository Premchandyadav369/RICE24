'use client';

import { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Search, KeyRound, ExternalLink, Layers, Truck, CloudSun } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

interface PlaceResult {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  googleMapsUri?: string;
}

interface RouteOverlayProps {
  coordinates: [number, number][]; // [lng, lat] from GeoJSON LineString
}

/**
 * Renders Routes API GeoJSON coordinates as a native google.maps.Polyline on the active Map.
 */
function RoutePolylineOverlay({ coordinates }: RouteOverlayProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || coordinates.length < 2 || typeof google === 'undefined') return;
    const path = coordinates.map(([lng, lat]) => ({ lat, lng }));
    const polyline = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: '#0A3B1E',
      strokeOpacity: 0.9,
      strokeWeight: 4,
      map,
    });
    return () => {
      polyline.setMap(null);
    };
  }, [map, coordinates]);

  return null;
}

const ENV_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

export default function GoogleMapsAgriSuite() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [sessionKey, setSessionKey] = useState<string>('');
  const activeKey = ENV_MAPS_KEY || sessionKey.trim();

  const [mapType, setMapType] = useState<'hybrid' | 'roadmap' | 'terrain'>('hybrid');
  const [searchQuery, setSearchQuery] = useState<string>(`APMC Mandi Cold Storage near ${activePlot.hubName}`);
  const [places, setPlaces] = useState<PlaceResult[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [routeStats, setRouteStats] = useState<{ distanceKm: number; durationMin: number; targetName: string } | null>(
    null
  );
  const [routingBusy, setRoutingBusy] = useState<boolean>(false);
  const [liveWeather, setLiveWeather] = useState<{
    condition: string;
    tempC: number;
    relativeHumidity: number;
    vpdKpa: number;
    windKmh: number;
    rainProbPct: number;
    totalRain5dMm?: number;
  } | null>(null);

  useEffect(() => {
    if (!activeKey) return;
    let cancelled = false;
    fetch(`/api/google-maps/weather?lat=${activePlot.lat}&lon=${activePlot.lon}`, {
      headers: sessionKey.trim() ? { 'x-demo-maps-key': sessionKey.trim() } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.current) {
          setLiveWeather({ ...d.current, totalRain5dMm: d.totalRain5dMm });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activePlot.lat, activePlot.lon, activeKey, sessionKey]);

  const runPlacesSearch = async (queryOverride?: string) => {
    const q = (queryOverride ?? searchQuery).trim();
    if (!q || !activeKey) return;
    setSearching(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/google-maps/places', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sessionKey.trim() ? { 'x-demo-maps-key': sessionKey.trim() } : {}),
        },
        body: JSON.stringify({
          textQuery: q,
          lat: activePlot.lat,
          lon: activePlot.lon,
          languageCode: isTe ? 'te' : 'en',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Places API search failed');
        setPlaces([]);
      } else {
        setPlaces(data.places || []);
      }
    } catch {
      setErrorMsg('Network error querying Places proxy');
    } finally {
      setSearching(false);
    }
  };

  const computeRouteToPlace = async (place: PlaceResult) => {
    if (!place.location || !activeKey) return;
    setRoutingBusy(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/google-maps/routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sessionKey.trim() ? { 'x-demo-maps-key': sessionKey.trim() } : {}),
        },
        body: JSON.stringify({
          originLat: activePlot.lat,
          originLng: activePlot.lon,
          destLat: place.location.latitude,
          destLng: place.location.longitude,
          languageCode: isTe ? 'te' : 'en',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Routes API call failed');
      } else {
        setRouteCoords(data.coordinates || []);
        const distKm = +((Number(data.distanceMeters) || 0) / 1000).toFixed(1);
        const durSec = parseInt(String(data.duration || '0s').replace('s', ''), 10) || 0;
        setRouteStats({
          distanceKm: distKm,
          durationMin: Math.max(1, Math.round(durSec / 60)),
          targetName: place.displayName?.text || 'Selected Mandi / Hub',
        });
      }
    } catch {
      setErrorMsg('Network error computing route');
    } finally {
      setRoutingBusy(false);
    }
  };

  return (
    <div key={lang} className="rice-lang-fade p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#0A3B1E] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <MapPin className="h-3 w-3" />
              Google Maps Platform · Places (New) &amp; Routes v2
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {activePlot.hubName} ({activePlot.lat.toFixed(3)}, {activePlot.lon.toFixed(3)})
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            {isTe
              ? 'గూగుల్ శాటిలైట్ వ్యూ, సమీప మండి/కోల్డ్ స్టోరేజ్ శోధన & రవాణా మార్గం'
              : 'Google Satellite View, Nearby Mandi/Cold-Storage Discovery & Traffic Routing'}
          </h3>
        </div>

        {/* Satellite / Hybrid / Terrain Switcher */}
        <div className="inline-flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(
            [
              { id: 'hybrid', label: 'Satellite + Labels' },
              { id: 'terrain', label: 'Terrain Elev.' },
              { id: 'roadmap', label: 'Road Freight' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMapType(m.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                mapType === m.id
                  ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-[#0A3B1E]" />
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* API Key Quickstart / Session Prototype Input when env key is absent */}
      {!activeKey ? (
        <div className="mt-5 rounded-xl border border-amber-200 bg-[#FAF8F2] p-5">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-slate-950">
                Connect a Free Google Maps Demo Key (or Production API Key)
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                To launch interactive Google Maps, live Places API (New) searches for APMC mandis &amp; cold stores, and Routes API truck directions around{' '}
                <strong>{activePlot.hubName}</strong> without billing setup:
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-slate-700">
                <li>
                  Open{' '}
                  <a
                    href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0A3B1E] underline"
                  >
                    Google Maps Demo Key Generator
                    <ExternalLink className="h-3 w-3" />
                  </a>{' '}
                  and sign in with any Google account (free prototyping quota, resets daily).
                </li>
                <li>
                  Paste the key below to preview live immediately, or add{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
                    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
                  </code>{' '}
                  and{' '}
                  <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">
                    GOOGLE_MAPS_API_KEY
                  </code>{' '}
                  to your <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">.env</code>.
                </li>
              </ol>

              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  type="password"
                  value={sessionKey}
                  onChange={(e) => setSessionKey(e.target.value)}
                  placeholder="Paste Google Maps Demo Key or API Key to activate..."
                  className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Places API (New) Quick Search Bar */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Cold Storage, APMC Mandi, KVK, Drip Dealer..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['Cold Storage', 'APMC Mandi', 'Krishi Vigyan Kendra'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const q = `${preset} near ${activePlot.hubName}`;
                    setSearchQuery(q);
                    void runPlacesSearch(q);
                  }}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#0A3B1E]"
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                onClick={() => void runPlacesSearch()}
                disabled={searching}
                className="cursor-pointer rounded-lg bg-[#0A3B1E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#082d17] disabled:opacity-60"
              >
                {searching ? 'Searching...' : 'Search Places'}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {errorMsg}
            </div>
          )}

          {liveWeather && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-[#FAF8F2] px-4 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A3B1E]">
                <CloudSun className="h-4 w-4 text-amber-600" />
                Google Weather ({activePlot.hubName}): {liveWeather.condition}
              </span>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-700 tabular-nums">
                <span>{liveWeather.tempC}°C</span>
                <span>RH {liveWeather.relativeHumidity}%</span>
                <span>VPD {liveWeather.vpdKpa} kPa</span>
                <span>Wind {liveWeather.windKmh} km/h</span>
                <span>5d Rain {liveWeather.totalRain5dMm ?? 0} mm ({liveWeather.rainProbPct}%)</span>
              </div>
            </div>
          )}

          {/* Interactive Google Map + Results Sidebar */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-[460px] w-full overflow-hidden rounded-xl border border-slate-200 lg:col-span-2">
              <APIProvider
                apiKey={activeKey}
                libraries={['marker']}
                language={isTe ? 'te' : 'en'}
                region="IN"
              >
                <Map
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={['gmp_git_agentskills_v1']}
                  defaultZoom={12}
                  center={{ lat: activePlot.lat, lng: activePlot.lon }}
                  mapTypeId={mapType}
                  gestureHandling="greedy"
                  style={{ width: '100%', height: '100%' }}
                >
                  {/* Active Farmland Plot AdvancedMarker */}
                  <AdvancedMarker
                    position={{ lat: activePlot.lat, lng: activePlot.lon }}
                    title={`${activePlot.hubName} (${activePlot.crop})`}
                  >
                    <Pin background="#0A3B1E" borderColor="#FFFFFF" glyphColor="#DF9F26" />
                  </AdvancedMarker>

                  {/* Live Places API (New) Results */}
                  {places.map((p) =>
                    p.location ? (
                      <AdvancedMarker
                        key={p.id}
                        position={{ lat: p.location.latitude, lng: p.location.longitude }}
                        title={p.displayName?.text || 'Agri Infrastructure'}
                      >
                        <Pin background="#0284C7" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
                      </AdvancedMarker>
                    ) : null
                  )}

                  {routeCoords.length >= 2 && <RoutePolylineOverlay coordinates={routeCoords} />}
                </Map>
              </APIProvider>
            </div>

            {/* Places & Routes Results Column */}
            <div className="flex h-[460px] flex-col rounded-xl border border-slate-200 bg-white p-4">
              <div className="border-b border-slate-100 pb-2.5">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Nearby Agri Logistics ({places.length})
                </div>
                {routeStats && (
                  <div className="mt-2 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-950">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Truck className="h-3.5 w-3.5 text-emerald-700" />
                      {routeStats.distanceKm} km · {routeStats.durationMin} mins
                    </span>
                    <span className="truncate max-w-[120px] font-mono text-[10px] text-emerald-800">
                      {routeStats.targetName}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {places.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                    Click <strong>Search Places</strong> or choose <strong>Cold Storage / APMC Mandi</strong> above to query real nearby infrastructure via Places API (New).
                  </div>
                ) : (
                  places.map((place) => (
                    <div
                      key={place.id}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 text-xs"
                    >
                      <div className="font-semibold text-slate-900">
                        {place.displayName?.text || 'Verified Place'}
                      </div>
                      {place.formattedAddress && (
                        <div className="mt-0.5 text-[11px] text-slate-600">{place.formattedAddress}</div>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void computeRouteToPlace(place)}
                          disabled={routingBusy || !place.location}
                          className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#0A3B1E] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#082d17] disabled:opacity-50"
                        >
                          <Navigation className="h-3 w-3" />
                          <span>Route Freight</span>
                        </button>
                        {place.googleMapsUri && (
                          <a
                            href={place.googleMapsUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline"
                          >
                            <span>Open Maps</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
