import { NextRequest, NextResponse } from 'next/server';
import { callUpstreamOrServerless, RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';
import { FREE_COMMUNITY_TOOLS } from '@/lib/mcp-license';
import { callRiceRpc, getSupabaseConfig } from '@/lib/supabase-rice';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const t0 = Date.now();
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat')) || 13.2008;
  const lon = Number(searchParams.get('lon')) || 78.7458;
  const commodity = (searchParams.get('commodity') || 'Tomato').trim();
  const state = (searchParams.get('state') || 'Andhra Pradesh').trim();
  const hubsCount = Number(searchParams.get('hubsCount')) || 16;

  const supaCfg = getSupabaseConfig();
  const ogdKey = process.env.DATA_GOV_IN_API_KEY?.trim();

  const [weatherRes, mandiRes, panIndiaMandiRes, supaRes] = await Promise.allSettled([
    callUpstreamOrServerless('get_weather', {
      latitude: lat,
      longitude: lon,
      forecast_days: 3,
    }),
    callUpstreamOrServerless('get_mandi_prices', {
      commodity,
      state,
      limit: 30,
    }),
    ogdKey
      ? fetch(
          `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(ogdKey)}&format=json&limit=100`,
          { signal: AbortSignal.timeout(7000) }
        ).then((r) => (r.ok ? r.json() : null))
      : Promise.resolve(null),
    supaCfg.configured
      ? callRiceRpc<{
          chambers?: unknown[];
          khata?: unknown[];
          pilots?: unknown[];
          rfqs?: unknown[];
        }>('rice_get_state', {}, 3500)
      : Promise.resolve(null),
  ]);

  let tempC = 0;
  let humidityPct = 0;
  let et0MmDay = 0;
  let rainMm = 0;
  let soilMoistureTop: number | null = null;
  let weatherLive = false;
  let weatherSource = 'Open-Meteo unavailable';

  if (weatherRes.status === 'fulfilled') {
    const wd = (weatherRes.value.envelope.data || {}) as {
      current?: {
        temperature_c?: number;
        humidity_pct?: number;
        precipitation_mm?: number;
        wind_speed_kmh?: number;
        soil_moisture_top_m3m3?: number | null;
      };
      daily_forecast?: Array<{
        date?: string;
        precipitation_mm?: number;
        et0_mm?: number;
      }>;
    };
    const cur = wd.current || {};
    const day0 = Array.isArray(wd.daily_forecast) ? wd.daily_forecast[0] : undefined;
    if (typeof cur.temperature_c === 'number') {
      tempC = cur.temperature_c;
      weatherLive = true;
    }
    if (typeof cur.humidity_pct === 'number') humidityPct = cur.humidity_pct;
    if (typeof day0?.et0_mm === 'number') et0MmDay = day0.et0_mm;
    if (typeof cur.precipitation_mm === 'number') rainMm = cur.precipitation_mm;
    else if (typeof day0?.precipitation_mm === 'number') rainMm = day0.precipitation_mm;
    if (typeof cur.soil_moisture_top_m3m3 === 'number') soilMoistureTop = cur.soil_moisture_top_m3m3;
    weatherSource = weatherRes.value.envelope.provenance?.source || 'Open-Meteo Forecast API';
  }

  type RawMandiRow = {
    commodity?: string;
    state?: string;
    market?: string;
    district?: string;
    modal_price?: string | number;
    min_price?: string | number;
    max_price?: string | number;
    modal_price_inr_qtl?: string | number;
    min_price_inr_qtl?: string | number;
    max_price_inr_qtl?: string | number;
    modal_price_inr_per_qtl?: string | number;
  };

  let totalQuotes = 0;
  let totalOgdCatalogRecords = 0;
  let uniqueCommoditiesCount = 0;
  let uniqueStatesCount = 0;
  let activeModalPerQ = 0;
  let activeMinPerQ = 0;
  let activeMaxPerQ = 0;
  let activeMarket = state;
  let mandiLive = false;
  let mandiSource = 'AGMARKNET / Reference Fallback';

  if (mandiRes.status === 'fulfilled') {
    const md = (mandiRes.value.envelope.data || {}) as {
      records?: RawMandiRow[];
      markets?: RawMandiRow[];
      reference_price_inr_per_qtl?: number;
      count?: number;
    };
    const rows = Array.isArray(md.records) ? md.records : [];
    const markets = Array.isArray(md.markets) ? md.markets : [];
    const activeRows = rows.length > 0 ? rows : markets;
    totalQuotes = activeRows.length || md.count || 0;
    const comms = new Set(activeRows.map((r) => r.commodity).filter(Boolean));
    const states = new Set(activeRows.map((r) => r.state).filter(Boolean));
    uniqueCommoditiesCount = comms.size || (activeRows.length > 0 ? 1 : 0);
    uniqueStatesCount = states.size;
    const firstValid =
      activeRows.find((r) => Number(r.modal_price ?? r.modal_price_inr_qtl ?? r.modal_price_inr_per_qtl ?? 0) > 0) ||
      activeRows[0];
    if (firstValid) {
      activeModalPerQ =
        Number(firstValid.modal_price ?? firstValid.modal_price_inr_qtl ?? firstValid.modal_price_inr_per_qtl) || 0;
      activeMinPerQ = Number(firstValid.min_price ?? firstValid.min_price_inr_qtl ?? activeModalPerQ) || 0;
      activeMaxPerQ = Number(firstValid.max_price ?? firstValid.max_price_inr_qtl ?? activeModalPerQ) || 0;
      activeMarket = firstValid.market ? `${firstValid.market}, ${firstValid.state || state}` : state;
    } else if (typeof md.reference_price_inr_per_qtl === 'number') {
      activeModalPerQ = md.reference_price_inr_per_qtl;
      activeMinPerQ = md.reference_price_inr_per_qtl;
      activeMaxPerQ = md.reference_price_inr_per_qtl;
    }
    mandiLive = mandiRes.value.envelope.provenance?.data_mode === 'live_api';
    mandiSource = mandiRes.value.envelope.provenance?.source || mandiSource;
  }

  if (panIndiaMandiRes.status === 'fulfilled' && panIndiaMandiRes.value) {
    const panJson = panIndiaMandiRes.value as { total?: number; count?: number; records?: RawMandiRow[] };
    const panRows = Array.isArray(panJson.records) ? panJson.records : [];
    if (panRows.length > 0) {
      const comms = new Set(panRows.map((r) => r.commodity?.trim()).filter(Boolean));
      const states = new Set(panRows.map((r) => r.state?.trim()).filter(Boolean));
      uniqueCommoditiesCount = Math.max(uniqueCommoditiesCount, comms.size);
      uniqueStatesCount = Math.max(uniqueStatesCount, states.size);
      totalQuotes = Math.max(totalQuotes, panRows.length);
      if (typeof panJson.total === 'number' && panJson.total > 0) {
        totalOgdCatalogRecords = panJson.total;
      }
      mandiLive = true;
    }
  }

  let chambersCount = 0;
  let khataCount = 0;
  let pilotCount = 0;
  let rfqCount = 0;
  let supabaseConnected = false;

  if (supaRes.status === 'fulfilled' && supaRes.value) {
    supabaseConnected = true;
    chambersCount = Array.isArray(supaRes.value.chambers) ? supaRes.value.chambers.length : 0;
    khataCount = Array.isArray(supaRes.value.khata) ? supaRes.value.khata.length : 0;
    pilotCount = Array.isArray(supaRes.value.pilots) ? supaRes.value.pilots.length : 0;
    rfqCount = Array.isArray(supaRes.value.rfqs) ? supaRes.value.rfqs.length : 0;
  }

  return NextResponse.json(
    {
      ok: true,
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - t0,
      inventory: {
        mcpToolsCount: RICE_MCP_TOOLS.length,
        freeToolsCount: FREE_COMMUNITY_TOOLS.size,
        hubsCount,
        icarZonesCount: 15,
      },
      weather: {
        live: weatherLive,
        tempC: Number(tempC.toFixed(1)),
        humidityPct: Math.round(humidityPct),
        et0MmDay: Number(et0MmDay.toFixed(1)),
        rainMm: Number(rainMm.toFixed(1)),
        soilMoistureTop,
        source: weatherSource,
      },
      mandi: {
        live: mandiLive,
        totalQuotes,
        totalOgdCatalogRecords,
        uniqueCommoditiesCount,
        uniqueStatesCount,
        activeModalPerQ,
        activeMinPerQ,
        activeMaxPerQ,
        activeMarket,
        source: mandiSource,
      },
      supabase: {
        connected: supabaseConnected,
        region: 'ap-south-1',
        chambersCount,
        khataCount,
        pilotCount,
        rfqCount,
      },
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    }
  );
}
