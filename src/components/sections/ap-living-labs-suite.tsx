'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CloudRain,
  Database,
  Download,
  Droplets,
  FileCode2,
  Landmark,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  ThermometerSnowflake,
  Wind,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import { ExplainPopover } from '@/components/ui/explain-popover';
import {
  AP_DATALAKE_TABLES,
  AP_LIVING_LABS_CATALOGUE,
  AP_SOVEREIGN_CHAT_MODELS,
  AP_SOVEREIGN_SPECIALIST_MODELS,
  LIVING_LABS_SUMMARY,
  type LivingLabsApiSpec,
} from '@/lib/ap-living-labs';
import { AP_DATALAKE_PURPOSES } from '@/lib/ap-datalake-auth';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';

interface LivingLabsPayload {
  ok: boolean;
  connector: {
    apLivingLabsKeyConfigured: boolean;
    apLivingLabsBaseUrlConfigured: boolean;
    apSovereignInferenceConfigured?: boolean;
    sovereignModels?: string[];
    mode: string;
    weatherBackingSource: string;
    datalakeAuth?: {
      autoRefreshConfigured?: boolean;
      cachedAccessValid?: boolean;
      cachedRefreshValid?: boolean;
      accessExpiresAtIso?: string | null;
    };
  };
  snapshot: {
    microclimate: {
      district: string;
      mandal: string;
      dataMode: string;
      weatherBaseline: {
        tempC: number;
        humidityPct: number;
        windKmh: number;
        rain24hMm: number;
        solarWm2Est: number;
        uvIndexEst: number;
        pm25UgM3Est: number;
        aerosolLoadTier: string;
        coldWaveAlert: boolean;
        fogDelayRisk: string;
      };
      decisions: {
        sprayWindowStatus: string;
        sprayReason: string;
        vpdKpa: number;
        fungalRisk: string;
        pvSoilingLossPct: number;
        reeferTransitBufferMin: number;
        workerHeatUvNotice: string;
      };
    };
    waterAndGw: {
      openGroundwaterSummary: {
        estimatedWaterTableDepthM: number;
        stressCategory: string;
        antiGlutWaterPenaltyPct: number;
        recommendedIrrigation: string;
      };
      rwsOneChemicalSummary: {
        waterPh: number;
        tdsPpm: number;
        totalHardnessMgL: number;
        dripScalingRisk: string;
        tankMixHydrolysisWarning: string;
        dairyLivestockAdvisory: string;
      };
      rwsOneBacteriologicalSummary: {
        packhouseWashSafe: boolean;
        exportComplianceNote: string;
      };
    };
    cleanRoom: {
      executionEnvironment: string;
      egressPolicy: string;
      aggregatedOutput: {
        evaluatedCrop: string;
        requestedAcres: number;
        approvedWaterSafeCeilingAcres: number;
        waterStressIndex: number;
        recommendedOverflowAlternative: string;
      };
      cleanRoomPythonSnippet: string;
    };
  };
}

type CatalogueFilter = 'all' | 'aware_weather' | 'groundwater_rws' | 'pgrs_boundaries' | 'restricted';

export function ApLivingLabsSuite() {
  const { activePlot, lang } = useRiceOs();
  const [subTab, setSubTab] = useState<'signals' | 'water_lab' | 'clean_room' | 'sovereign_ai' | 'catalogue'>('signals');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<LivingLabsPayload | null>(null);

  // Sovereign AI & Data Lake Console state
  const [sovModel, setSovModel] = useState<string>('google/gemma-4-31B-it');
  const [sovPrompt, setSovPrompt] = useState<string>(
    'Give 3 drip irrigation and spray buffer steps for Tomato growers in Chittoor when borewell TDS is 900 ppm.'
  );
  const [sovRunning, setSovRunning] = useState(false);
  const [sovAnswer, setSovAnswer] = useState<{ model: string; latencyMs: number; answer: string } | null>(null);
  const [sovError, setSovError] = useState<string | null>(null);
  const [selectedTableKey, setSelectedTableKey] = useState<string>(AP_DATALAKE_TABLES[0].tableKey);
  const [dlPurpose, setDlPurpose] = useState<string>('RESEARCH_ANONYMISED');
  const [dlPageToken, setDlPageToken] = useState<string>('');
  const [dlNextPageToken, setDlNextPageToken] = useState<string | null>(null);
  const [customDlToken, setCustomDlToken] = useState<string>('');
  const [dlRefreshTokenInput, setDlRefreshTokenInput] = useState<string>('');
  const [dlQueryOut, setDlQueryOut] = useState<string | null>(null);
  const [dlAuthExpiredMsg, setDlAuthExpiredMsg] = useState<string | null>(null);

  // Interactive RWSOne Water Lab inputs
  const [waterPh, setWaterPh] = useState(7.4);
  const [tdsPpm, setTdsPpm] = useState(680);
  const [hardnessMgL, setHardnessMgL] = useState(280);
  const [gwDepthM, setGwDepthM] = useState(28.5);
  const [waterSimResult, setWaterSimResult] = useState<LivingLabsPayload['snapshot']['waterAndGw'] | null>(null);

  // Clean Room inputs
  const [cleanRoomAcres, setCleanRoomAcres] = useState(60);
  const [stressIndex, setStressIndex] = useState(0.68);
  const [cleanRoomSimResult, setCleanRoomSimResult] = useState<LivingLabsPayload['snapshot']['cleanRoom'] | null>(null);

  // Catalogue browser filter
  const [catFilter, setCatFilter] = useState<CatalogueFilter>('all');
  const [catQuery, setCatQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(
      `/api/ap-living-labs?lat=${encodeURIComponent(activePlot.lat)}&lon=${encodeURIComponent(activePlot.lon)}&hub=${encodeURIComponent(activePlot.hubName)}&crop=${encodeURIComponent(activePlot.crop)}&acres=${encodeURIComponent(activePlot.acres)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json: LivingLabsPayload | null) => {
        if (!cancelled && json?.ok) {
          setData(json);
          setWaterSimResult(json.snapshot.waterAndGw);
          setCleanRoomSimResult(json.snapshot.cleanRoom);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activePlot.hubId, activePlot.lat, activePlot.lon, activePlot.hubName, activePlot.crop, activePlot.acres]);

  const runWaterLabSim = async () => {
    const res = await fetch('/api/ap-living-labs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tool: 'water_rwsone',
        district: activePlot.hubName.split(',')[0],
        mandal: activePlot.hubName.split(',')[0],
        crop: activePlot.crop,
        waterPh,
        tdsPpm,
        hardnessMgL,
        groundwaterDepthM: gwDepthM,
      }),
    });
    if (res.ok) {
      const j = await res.json();
      if (j.result) setWaterSimResult(j.result);
    }
  };

  const runCleanRoomSim = async () => {
    const res = await fetch('/api/ap-living-labs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tool: 'clean_room_job',
        district: activePlot.hubName.split(',')[0],
        mandal: activePlot.hubName.split(',')[0],
        crop: activePlot.crop,
        acres: cleanRoomAcres,
        extractionStressIndex: stressIndex,
      }),
    });
    if (res.ok) {
      const j = await res.json();
      if (j.result) setCleanRoomSimResult(j.result);
    }
  };

  const runSovereignInference = async (e: React.FormEvent) => {
    e.preventDefault();
    setSovRunning(true);
    setSovError(null);
    try {
      const res = await fetch('/api/ap-living-labs/inference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chat',
          model: sovModel,
          lang,
          prompt: `Plot: ${activePlot.hubName}, ${activePlot.state} | Crop: ${activePlot.crop} | Soil pH: ${activePlot.soilPh}.\n\n${sovPrompt}`,
        }),
      });
      const j = await res.json();
      if (!res.ok || !j.ok) {
        setSovError(j.error || `HTTP ${res.status}`);
      } else {
        setSovAnswer({ model: j.model, latencyMs: j.latencyMs, answer: j.answer });
      }
    } catch (err) {
      setSovError(err instanceof Error ? err.message : 'Sovereign inference error');
    } finally {
      setSovRunning(false);
    }
  };

  const runDataLakeList = async () => {
    setDlAuthExpiredMsg(null);
    setDlQueryOut('Fetching authorized Data Lake datasets (GET /api/v1/datasets)...');
    try {
      const res = await fetch('/api/ap-living-labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'datalake_list',
          dlToken: customDlToken.trim() || undefined,
        }),
      });
      const j = await res.json();
      if (j.authExpired) {
        setDlAuthExpiredMsg(String(j.nextStep || '5-minute portal JWT expired.'));
      }
      setDlQueryOut(JSON.stringify(j, null, 2));
    } catch (err) {
      setDlQueryOut(String(err));
    }
  };

  const runDataLakeProbe = async (explicitPageToken?: string) => {
    setDlAuthExpiredMsg(null);
    setDlNextPageToken(null);
    setDlQueryOut(`Querying Data Lake (${selectedTableKey} · purpose=${dlPurpose})...`);
    try {
      const res = await fetch('/api/ap-living-labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'datalake_query',
          tableKey: selectedTableKey,
          purpose: dlPurpose,
          filters: {},
          pageToken: (explicitPageToken ?? dlPageToken).trim() || undefined,
          dlToken: customDlToken.trim() || undefined,
        }),
      });
      const j = await res.json();
      if (j.authExpired) {
        setDlAuthExpiredMsg(String(j.nextStep || '5-minute portal JWT expired.'));
      }
      const nextTok = j?.body?.responseMetadata?.nextPageToken;
      if (typeof nextTok === 'string' && nextTok) {
        setDlNextPageToken(nextTok);
      }
      setDlQueryOut(JSON.stringify(j, null, 2));
    } catch (err) {
      setDlQueryOut(String(err));
    }
  };

  const runDataLakeExport = async (format: 'json' | 'xlsx') => {
    setDlAuthExpiredMsg(null);
    setDlQueryOut(`Exporting ${selectedTableKey} as ${format.toUpperCase()}...`);
    try {
      const res = await fetch('/api/ap-living-labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'datalake_export',
          tableKey: selectedTableKey,
          purpose: dlPurpose,
          filters: {},
          format,
          dlToken: customDlToken.trim() || undefined,
        }),
      });
      if (format === 'xlsx' && res.ok && res.headers.get('content-type')?.includes('spreadsheetml')) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedTableKey}.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
        setDlQueryOut(`Downloaded ${selectedTableKey}.xlsx (${blob.size} bytes)`);
        return;
      }
      const j = await res.json();
      if (j.authExpired) {
        setDlAuthExpiredMsg(String(j.nextStep || '5-minute portal JWT expired.'));
      }
      if (res.ok && format === 'json' && j.body) {
        const blob = new Blob([JSON.stringify(j.body, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedTableKey}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
      setDlQueryOut(JSON.stringify(j, null, 2));
    } catch (err) {
      setDlQueryOut(String(err));
    }
  };

  const runDataLakeTokenRefresh = async () => {
    setDlAuthExpiredMsg(null);
    setDlQueryOut('Exchanging refresh_token via Keycloak data-lake-cli (server-side only)...');
    try {
      const res = await fetch('/api/ap-living-labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'datalake_token_refresh',
          refreshToken: dlRefreshTokenInput.trim() || undefined,
        }),
      });
      const j = await res.json();
      if (j.ok) {
        setDlRefreshTokenInput('');
      }
      setDlQueryOut(JSON.stringify(j, null, 2));
    } catch (err) {
      setDlQueryOut(String(err));
    }
  };

  const runDataLakeTokenRevoke = async () => {
    setDlQueryOut('Revoking Keycloak refresh session (/logout)...');
    try {
      const res = await fetch('/api/ap-living-labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: 'datalake_token_revoke',
          refreshToken: dlRefreshTokenInput.trim() || undefined,
        }),
      });
      const j = await res.json();
      setDlRefreshTokenInput('');
      setDlQueryOut(JSON.stringify(j, null, 2));
    } catch (err) {
      setDlQueryOut(String(err));
    }
  };

  const downloadCleanRoomBundle = () => {
    const payload = {
      catalogue: 'AP AI Living Labs / RTGS Society',
      summary: LIVING_LABS_SUMMARY,
      activePlot: { hubName: activePlot.hubName, crop: activePlot.crop, acres: activePlot.acres },
      cleanRoomJob: cleanRoomSimResult || data?.snapshot.cleanRoom,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-AP-RTGS-CleanRoom-${activePlot.hubId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredCatalogue = useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    return AP_LIVING_LABS_CATALOGUE.filter((api: LivingLabsApiSpec) => {
      if (catFilter === 'aware_weather' && api.domain !== 'weather') return false;
      if (catFilter === 'groundwater_rws' && api.domain !== 'groundwater' && api.domain !== 'water_quality') return false;
      if (catFilter === 'pgrs_boundaries' && api.domain !== 'governance' && api.domain !== 'boundaries') return false;
      if (catFilter === 'restricted' && api.access !== 'restricted_clean_room') return false;
      if (!q) return true;
      return (
        api.name.toLowerCase().includes(q) ||
        api.platform.toLowerCase().includes(q) ||
        api.summary.toLowerCase().includes(q) ||
        api.riceTarget.toLowerCase().includes(q)
      );
    });
  }, [catFilter, catQuery]);

  const micro = data?.snapshot.microclimate;
  const activeWater = waterSimResult || data?.snapshot.waterAndGw;
  const activeCleanRoom = cleanRoomSimResult || data?.snapshot.cleanRoom;

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Masthead */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#071D12] via-[#0A2E1D] to-slate-950 p-5 text-white">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-200">
                <Landmark className="h-3 w-3" aria-hidden="true" />
                AP AI Living Labs · RTGS AWARE + RWSOne + PGRS
              </span>
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                {LIVING_LABS_SUMMARY.totalApis} APIs ({LIVING_LABS_SUMMARY.openApis} Open + {LIVING_LABS_SUMMARY.restrictedApis} Clean Room) · {LIVING_LABS_SUMMARY.totalDocumentedFields} Fields
              </span>
            </div>
            <h3 className="mt-2.5 text-lg font-bold tracking-tight sm:text-xl">
              Andhra Pradesh State Governance, Mandal Weather, 87-Field Water Lab &amp; Clean Room Integration
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">
              All 28 AI Living Labs catalogue APIs mapped cleanly into RICE workflows: AWARE mandal/AWS weather &amp; groundwater, RWSOne 87-field water chemistry, SGSW PGRS grievances, and zero-egress Clean Room water caps.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 font-mono text-[11px] text-amber-200">
              <Activity className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
              {data?.connector.apSovereignInferenceConfigured
                ? 'Sovereign AI Gateway Live (8 Models)'
                : data?.connector.apLivingLabsKeyConfigured
                ? 'Live RTGS Portal Key Active'
                : 'Hybrid Mode (Live Open-Meteo + RTGS Schemas)'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/ap-living-labs/dossier?format=markdown&hub=${encodeURIComponent(activePlot.hubName)}&crop=${encodeURIComponent(activePlot.crop)}&acres=${encodeURIComponent(activePlot.acres)}&lat=${encodeURIComponent(activePlot.lat)}&lon=${encodeURIComponent(activePlot.lon)}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/20 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-400/30"
              >
                <Download className="h-3.5 w-3.5" />
                Export AP Govt Dossier (.md)
              </a>
              <ExplainPopover
              tone="dark"
              align="right"
              buttonLabel="Provenance & Clean Room"
              title="RTGS AP 28-API Connector Provenance"
              confidence={data?.connector.apLivingLabsKeyConfigured ? 'Live API' : 'ICAR / Govt Formula'}
              meaning="Integrates all 25 Open-Access APIs via AP_LIVING_LABS_API_KEY + AP_LIVING_LABS_BASE_URL when set, backed cleanly by live Open-Meteo weather when portal credentials are absent. The 3 Restricted APIs execute via aggregated Data Clean Room jobs."
              formula="343 total fields = AWARE Weather/Bounds (19 Open + 1 Restricted) + Groundwater (2 Open + 2 Restricted) + RWSOne (102f) + PGRS (13f)"
              source="AI Living Labs Catalogue + Open-Meteo Fallback"
            />
            </div>
          </div>
        </div>

        {/* Sub-navigation */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/15 pt-4">
          {([
            ['signals', '1. AWARE Mandal Microclimate'],
            ['water_lab', '2. Groundwater & RWSOne Water Lab (87f)'],
            ['clean_room', '3. Clean Room (3 Restricted) & PGRS'],
            ['sovereign_ai', '4. Sovereign AI (Sarvam/Gemma) & Data Lake'],
            ['catalogue', `5. All 28 APIs (${LIVING_LABS_SUMMARY.totalDocumentedFields} Fields)`],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={subTab === id}
              onClick={() => setSubTab(id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                subTab === id
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/15 bg-white/10 text-slate-100 hover:bg-white/20'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* PANEL 1: AWARE Mandal Microclimate */}
      {subTab === 'signals' && (
        <div className="space-y-4">
          {loading || !micro ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center font-mono text-xs text-slate-600">
              Syncing AP AWARE microclimate for {activePlot.hubName}...
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-sky-800">
                    <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AWARE Mandal Winds + Spray Drift Gate</span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-slate-950">
                    {micro.decisions.sprayWindowStatus} ({micro.weatherBaseline.windKmh} km/h)
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{micro.decisions.sprayReason}</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-800">
                    <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AWARE Humidity + AWS Rainfall</span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-slate-950">
                    {micro.weatherBaseline.humidityPct}% RH · VPD {micro.decisions.vpdKpa} kPa
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Fungal Blight Risk: <strong>{micro.decisions.fungalRisk}</strong> · 24h Rain {micro.weatherBaseline.rain24hMm} mm
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-amber-800">
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AWARE Solar + UV + PM2.5/Aerosol</span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-slate-950">
                    {micro.weatherBaseline.solarWm2Est} W/m² · UV {micro.weatherBaseline.uvIndexEst}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Aerosol Tier: <strong>{micro.weatherBaseline.aerosolLoadTier}</strong> (PV soiling ~{micro.decisions.pvSoilingLossPct}%) · {micro.decisions.workerHeatUvNotice}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-indigo-800">
                    <ThermometerSnowflake className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AWARE Cold Wave + Fog Transit Guard</span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold text-slate-950">
                    {micro.weatherBaseline.tempC}°C · Fog {micro.weatherBaseline.fogDelayRisk}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Cold Wave: <strong>{micro.weatherBaseline.coldWaveAlert ? 'ALERT (<11.5°C)' : 'Clear'}</strong> · Reefer Dispatch Buffer +{micro.decisions.reeferTransitBufferMin} min
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 lg:col-span-5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#0A3B1E]">
                  <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Provenance &amp; Wired Mandal APIs</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  Weather Source: <strong>{data?.connector.weatherBackingSource}</strong>
                </p>
                <div className="mt-3 space-y-1.5 font-mono text-[11px] text-slate-800">
                  <div>• AWS/ARG 24h Rain (19 fields) &amp; Mandal Rain (8 fields)</div>
                  <div>• Mandal Winds (9 fields) &amp; Mandal Humidity (9 fields)</div>
                  <div>• Mandal Solar (9 fields) &amp; Mandal UV Index (8 fields)</div>
                  <div>• Mandal Cold Wave (11 fields) &amp; Mandal Fog (8 fields)</div>
                  <div>• Mandal PM2.5 (8 fields) &amp; Aerosol Load (8 fields)</div>
                  <div>• District/Mandal Boundary Masters (2 + 4 fields)</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PANEL 2: Open Groundwater + RWSOne 87-Field Chemical & Bacteriological Lab */}
      {subTab === 'water_lab' && activeWater && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
            <div className="font-mono text-[10px] font-bold uppercase text-[#0A3B1E]">
              RWSOne Water Chemistry (87 Fields) + Groundwater (12 Fields)
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span className="font-semibold text-slate-700">Water pH</span>
                <input
                  type="number"
                  step="0.1"
                  value={waterPh}
                  onChange={(e) => setWaterPh(Number(e.target.value) || 7.2)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700">TDS (ppm)</span>
                <input
                  type="number"
                  step="50"
                  value={tdsPpm}
                  onChange={(e) => setTdsPpm(Number(e.target.value) || 600)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700">Hardness (mg/L)</span>
                <input
                  type="number"
                  step="20"
                  value={hardnessMgL}
                  onChange={(e) => setHardnessMgL(Number(e.target.value) || 250)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700">Groundwater Depth (m)</span>
                <input
                  type="number"
                  step="2.5"
                  value={gwDepthM}
                  onChange={(e) => setGwDepthM(Number(e.target.value) || 25)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
            </div>
            <button
              type="button"
              onClick={runWaterLabSim}
              className="w-full cursor-pointer rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
            >
              Evaluate Borewell, Drip &amp; Spray Tank Chemistry
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-sky-800">
                Open Groundwater (12 Fields)
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-950">
                {activeWater.openGroundwaterSummary.stressCategory} ({activeWater.openGroundwaterSummary.estimatedWaterTableDepthM}m)
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Anti-Glut Water Penalty: <strong>{activeWater.openGroundwaterSummary.antiGlutWaterPenaltyPct}%</strong> · {activeWater.openGroundwaterSummary.recommendedIrrigation}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-800">
                RWSOne Chemical Drip &amp; Tank-Mix Guard
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-slate-950">
                Drip Scaling: {activeWater.rwsOneChemicalSummary.dripScalingRisk}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {activeWater.rwsOneChemicalSummary.tankMixHydrolysisWarning}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">
                  RWSOne Bacteriological (15f) + Dairy Livestock Safety
                </div>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0A3B1E]">
                  {activeWater.rwsOneBacteriologicalSummary.packhouseWashSafe ? 'PACKHOUSE WASH PASS' : 'WASH POLISH REQUIRED'}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-700">
                <strong>Dairy Check:</strong> {activeWater.rwsOneChemicalSummary.dairyLivestockAdvisory}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                <strong>Packhouse Check:</strong> {activeWater.rwsOneBacteriologicalSummary.exportComplianceNote}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* PANEL 3: Clean Room (3 Restricted) & PGRS Village Secretariat Radar */}
      {subTab === 'clean_room' && activeCleanRoom && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl border border-amber-200 bg-[#FAF8F2] p-5 lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-amber-900">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>RTGS Data Clean Room (3 Restricted APIs · 31 Fields)</span>
              </div>
              <button
                type="button"
                onClick={downloadCleanRoomBundle}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A3B1E] hover:bg-emerald-50"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>Export Clean Room JSON</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span className="font-semibold text-slate-700">Cluster Acres Requested</span>
                <input
                  type="number"
                  step="10"
                  min="10"
                  value={cleanRoomAcres}
                  onChange={(e) => setCleanRoomAcres(Math.max(10, Number(e.target.value) || 30))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono font-bold text-slate-900"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-slate-700">Groundwater Extraction Stress ({Math.round(stressIndex * 100)}%)</span>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={stressIndex}
                  onChange={(e) => setStressIndex(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#0A3B1E]"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={runCleanRoomSim}
              className="w-full cursor-pointer rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
            >
              Run Privacy-Safe Clean Room Water Ceiling Calculation
            </button>

            <div className="rounded-xl border border-emerald-200 bg-white p-4 text-xs">
              <div className="font-mono text-[10px] font-bold uppercase text-[#0A3B1E]">
                Aggregated Output Leaving Clean Room (Zero Raw Rows Exposed)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 font-mono">
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-[10px] text-slate-500">Safe Crop Ceiling</div>
                  <div className="text-base font-bold text-[#0A3B1E]">
                    {activeCleanRoom.aggregatedOutput.approvedWaterSafeCeilingAcres} / {activeCleanRoom.aggregatedOutput.requestedAcres} ac
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="text-[10px] text-slate-500">Overflow Redirect</div>
                  <div className="text-xs font-bold text-slate-900">
                    {activeCleanRoom.aggregatedOutput.recommendedOverflowAlternative}
                  </div>
                </div>
              </div>
              <pre className="mt-3 w-full max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-slate-950 p-3 font-mono text-[10.5px] text-emerald-100">
                {activeCleanRoom.cleanRoomPythonSnippet}
              </pre>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-indigo-800">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PGRS · AP SGSW Village Secretariat Signals (13 Fields)</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Tracks rural bottlenecks across SGSW Secretariats (Nov 2025 – Nov 2026 schema) so FPOs &amp; state officers pinpoint systemic infrastructure failures:
            </p>
            <ul className="space-y-2 text-xs text-slate-800">
              {[
                'Borewell / Minor Irrigation Supply Outages per Secretariat',
                '11kV Agri-Feeder & PM-KUSUM Transformer Repair Delays',
                'PMFBY Crop-Loss Insurance & e-Crop Settlement Friction',
                'APMC / e-NAM Weighbridge & Delayed Payment Tickets',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A3B1E]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* PANEL 4: Sovereign AI Inference Gateway & Live Data Lake Table Explorer */}
      {subTab === 'sovereign_ai' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <form
            onSubmit={runSovereignInference}
            className="min-w-0 space-y-3 rounded-2xl border border-emerald-200 bg-white p-5 lg:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[10px] font-bold uppercase text-[#0A3B1E]">
                Live AP Sovereign Inference · <code className="lowercase">inference-dashboard.ailivinglabs.ap.gov.in</code>
              </div>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#0A3B1E]">
                8 Allowed Models
              </span>
            </div>

            <label className="block text-xs">
              <span className="font-semibold text-slate-700">Sovereign LLM Model</span>
              <select
                value={sovModel}
                onChange={(e) => setSovModel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-mono text-xs font-semibold text-slate-900"
              >
                {AP_SOVEREIGN_CHAT_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} ({m.id})
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs">
              <span className="font-semibold text-slate-700">Agronomy Prompt ({activePlot.hubName} · {activePlot.crop})</span>
              <textarea
                rows={3}
                value={sovPrompt}
                onChange={(e) => setSovPrompt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
              />
            </label>

            <button
              type="submit"
              disabled={sovRunning}
              className="w-full cursor-pointer rounded-xl bg-[#0A3B1E] px-4 py-2 text-xs font-bold text-white hover:bg-[#082d17] disabled:opacity-60"
            >
              {sovRunning ? `Running ${sovModel}...` : `Run Live on ${sovModel}`}
            </button>

            {sovError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{sovError}</div>
            )}

            {sovAnswer && (
              <div className="rounded-xl border border-emerald-200 bg-[#FAF8F2] p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[#0A3B1E]">
                  <span>MODEL: {sovAnswer.model}</span>
                  <span>{sovAnswer.latencyMs} ms</span>
                </div>
                <FormattedAiMarkdown text={sovAnswer.answer} compact />
              </div>
            )}

            <div className="border-t border-slate-100 pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[10px] font-semibold uppercase text-slate-500">
                  Also Provisioned on Key: ASR, OCR &amp; Vision Embeddings
                </div>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('rice:switch-tab', { detail: 'inputs-plotter' }))}
                  className="cursor-pointer rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-900 hover:bg-sky-100"
                >
                  Open Indic-OCR Soil Scanner →
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {AP_SOVEREIGN_SPECIALIST_MODELS.map((sp) => (
                  <span key={sp.id} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-700">
                    {sp.id}
                  </span>
                ))}
              </div>
            </div>
          </form>

          <div className="min-w-0 space-y-3 rounded-2xl border border-slate-200 bg-[#FAF8F2] p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[10px] font-bold uppercase text-sky-900">
                22 Published Data Lake Routes · <code className="lowercase">datalakes.ailivinglabs.ap.gov.in</code>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                  data?.connector?.datalakeAuth?.autoRefreshConfigured
                    ? 'bg-emerald-100 text-[#0A3B1E]'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {data?.connector?.datalakeAuth?.autoRefreshConfigured ? 'OAuth2 Auto-Refresh Ready' : '5-Min Session JWT Mode'}
              </span>
            </div>

            <label className="block min-w-0 text-xs">
              <span className="font-semibold text-slate-700">Published Dataset Route ({AP_DATALAKE_TABLES.length} Logical Routes · Provider: sasa)</span>
              <select
                value={selectedTableKey}
                onChange={(e) => setSelectedTableKey(e.target.value)}
                className="mt-1 w-full min-w-0 max-w-full truncate rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] font-semibold text-slate-900"
              >
                {AP_DATALAKE_TABLES.map((t) => (
                  <option key={t.tableKey} value={t.tableKey}>
                    {t.label} ({t.tableKey})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
              <label className="block min-w-0">
                <span className="font-semibold text-slate-700">Purpose Enum (v1 API Contract)</span>
                <select
                  value={dlPurpose}
                  onChange={(e) => setDlPurpose(e.target.value)}
                  className="mt-1 w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] font-semibold text-slate-900"
                >
                  {AP_DATALAKE_PURPOSES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block min-w-0">
                <span className="font-semibold text-slate-700">Optional Pagination Token</span>
                <input
                  type="text"
                  value={dlPageToken}
                  onChange={(e) => setDlPageToken(e.target.value)}
                  placeholder="responseMetadata.nextPageToken"
                  className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900"
                />
              </label>
            </div>

            {(() => {
              const activeTbl = AP_DATALAKE_TABLES.find((x) => x.tableKey === selectedTableKey);
              if (!activeTbl) return null;
              return (
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-[11px] space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="break-all font-mono text-[10px] font-bold uppercase text-slate-500">
                      Upstream: {activeTbl.upstreamTableKey}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{activeTbl.programme}</span>
                  </div>
                  <div className="break-words font-mono text-slate-800">{activeTbl.sampleFields.join(', ')}</div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
              <label className="block min-w-0">
                <span className="font-semibold text-slate-700">Portal Access JWT (5-min override)</span>
                <input
                  type="password"
                  value={customDlToken}
                  onChange={(e) => setCustomDlToken(e.target.value)}
                  placeholder="Bearer access_token"
                  className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900"
                />
              </label>
              <label className="block min-w-0">
                <span className="font-semibold text-slate-700">Keycloak OAuth2 Refresh Token (30-min)</span>
                <input
                  type="password"
                  value={dlRefreshTokenInput}
                  onChange={(e) => setDlRefreshTokenInput(e.target.value)}
                  placeholder="data-lake-cli refresh_token"
                  className="mt-1 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-900"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => runDataLakeProbe()}
                className="w-full cursor-pointer rounded-xl border border-sky-700 bg-sky-700 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-sky-800"
              >
                Query (<code className="font-mono text-[10px]">POST /query</code>)
              </button>
              <button
                type="button"
                onClick={runDataLakeList}
                className="w-full cursor-pointer rounded-xl border border-emerald-700 bg-emerald-700 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-emerald-800"
              >
                List (<code className="font-mono text-[10px]">GET /datasets</code>)
              </button>
              <button
                type="button"
                onClick={() => runDataLakeExport('json')}
                className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-slate-900"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => runDataLakeExport('xlsx')}
                className="w-full cursor-pointer rounded-xl border border-indigo-700 bg-indigo-700 px-2.5 py-2 text-[11px] font-bold text-white hover:bg-indigo-800"
              >
                Export Excel (.xlsx)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={runDataLakeTokenRefresh}
                className="cursor-pointer rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-950 hover:bg-amber-100"
              >
                Refresh Token (data-lake-cli)
              </button>
              <button
                type="button"
                onClick={runDataLakeTokenRevoke}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-[10px] font-bold text-slate-700 hover:bg-slate-100"
              >
                Revoke Session (/logout)
              </button>
              {dlNextPageToken && (
                <button
                  type="button"
                  onClick={() => {
                    setDlPageToken(dlNextPageToken);
                    runDataLakeProbe(dlNextPageToken);
                  }}
                  className="cursor-pointer rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 font-mono text-[10px] font-bold text-sky-900 hover:bg-sky-100"
                >
                  Fetch Next Page →
                </button>
              )}
            </div>

            {dlAuthExpiredMsg && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-950">
                <div className="font-bold">Portal Session JWT Expired (Showing Verified Schema Preview)</div>
                <p className="mt-0.5 leading-snug">{dlAuthExpiredMsg}</p>
                <a
                  href="https://ailivinglabs.ap.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block font-mono font-bold text-[#0A3B1E] underline"
                >
                  Open ailivinglabs.ap.gov.in Startup Verification →
                </a>
              </div>
            )}

            {dlQueryOut && (
              <pre className="max-h-48 w-full max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-slate-950 p-3 font-mono text-[10.5px] text-emerald-100">
                {dlQueryOut}
              </pre>
            )}
          </div>
        </div>
      )}

      {/* PANEL 5: Complete 28-API Catalogue Explorer */}
      {subTab === 'catalogue' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {([
                ['all', `All (${LIVING_LABS_SUMMARY.totalApis})`],
                ['aware_weather', 'AWARE Weather (16)'],
                ['groundwater_rws', 'Groundwater & RWSOne (6)'],
                ['pgrs_boundaries', 'Boundaries & PGRS (4)'],
                ['restricted', `Clean Room Restricted (${LIVING_LABS_SUMMARY.restrictedApis})`],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={catFilter === key}
                  onClick={() => setCatFilter(key)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    catFilter === key
                      ? 'border-[#0A3B1E] bg-[#0A3B1E] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search 28 AP Living Labs APIs"
                value={catQuery}
                onChange={(e) => setCatQuery(e.target.value)}
                placeholder="Search API, field or RICE target..."
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredCatalogue.map((api) => (
              <div
                key={api.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3.5 text-xs shadow-2xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-800">
                      <Database className="h-3 w-3 text-[#0A3B1E]" aria-hidden="true" />
                      {api.platform} · {api.granularity}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase ${
                        api.access === 'open'
                          ? 'bg-emerald-100 text-[#0A3B1E]'
                          : 'bg-amber-100 text-amber-950'
                      }`}
                    >
                      {api.access === 'open' ? 'Open API' : 'Clean Room'} · {api.responseFields}f
                    </span>
                  </div>
                  <div className="mt-2 font-semibold text-slate-950">{api.name}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">{api.summary}</p>
                </div>
                <div className="mt-2.5 flex items-center gap-1 border-t border-slate-100 pt-2 font-mono text-[10px] text-emerald-800">
                  <FileCode2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{api.riceTarget}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
