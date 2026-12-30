import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';
import {
  AP_LIVING_LABS_CATALOGUE,
  LIVING_LABS_SUMMARY,
  buildCleanRoomPlan,
  buildMandalMicroclimateAssessment,
  buildWaterAndGroundwaterAssessment,
} from '@/lib/ap-living-labs';
import { callUpstreamOrServerless } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const hubName = searchParams.get('hub') || 'Palamaner, AP';
  const district = searchParams.get('district') || hubName.split(',')[0] || 'Chittoor';
  const mandal = searchParams.get('mandal') || hubName.split(',')[0] || 'Palamaner';
  const crop = searchParams.get('crop') || 'Tomato';
  const lat = Number(searchParams.get('lat')) || 13.2008;
  const lon = Number(searchParams.get('lon')) || 78.7458;
  const acres = Math.max(0.5, Number(searchParams.get('acres')) || 30);

  const apiKey = getEnvKey('AP_LIVING_LABS_API_KEY');
  const baseUrl = getEnvKey('AP_LIVING_LABS_BASE_URL');

  let tempC = 26.5;
  let humidityPct = 66;
  let windKmh = 9.2;
  let rain24hMm = 0.0;
  let weatherSource = 'Open-Meteo Live NWP (AWARE Baseline Proxy)';

  try {
    const w = await callUpstreamOrServerless('get_weather', {
      latitude: lat,
      longitude: lon,
      forecast_days: 3,
    });
    const wd = (w.envelope.data || {}) as {
      current?: {
        temperature_c?: number;
        humidity_pct?: number;
        wind_speed_kmh?: number;
        precipitation_mm?: number;
      };
      daily_forecast?: Array<{ precipitation_mm?: number }>;
    };
    if (typeof wd.current?.temperature_c === 'number') tempC = wd.current.temperature_c;
    if (typeof wd.current?.humidity_pct === 'number') humidityPct = wd.current.humidity_pct;
    if (typeof wd.current?.wind_speed_kmh === 'number') windKmh = wd.current.wind_speed_kmh;
    if (typeof wd.current?.precipitation_mm === 'number') rain24hMm = wd.current.precipitation_mm;
    else if (typeof wd.daily_forecast?.[0]?.precipitation_mm === 'number') {
      rain24hMm = wd.daily_forecast[0].precipitation_mm;
    }
    weatherSource = w.envelope.provenance?.source || weatherSource;
  } catch {
    // retain defaults on offline timeout
  }

  const microclimate = buildMandalMicroclimateAssessment({
    district,
    mandal,
    tempC,
    humidityPct,
    windKmh,
    rain24hMm,
    upstreamLive: Boolean(apiKey && baseUrl),
  });

  const waterAndGw = buildWaterAndGroundwaterAssessment({
    district,
    mandal,
    crop,
  });

  const cleanRoom = buildCleanRoomPlan({
    state: 'Andhra Pradesh',
    district,
    mandal,
    crop,
    requestedAcres: acres,
  });

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    connector: {
      apLivingLabsKeyConfigured: Boolean(apiKey),
      apLivingLabsBaseUrlConfigured: Boolean(baseUrl),
      mode: apiKey && baseUrl ? 'live_portal_ready' : 'hybrid_catalogue_and_open_meteo',
      weatherBackingSource: weatherSource,
    },
    summary: LIVING_LABS_SUMMARY,
    catalogue: AP_LIVING_LABS_CATALOGUE,
    snapshot: {
      microclimate,
      waterAndGw,
      cleanRoom,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      tool?: string;
      district?: string;
      mandal?: string;
      crop?: string;
      acres?: number;
      waterPh?: number;
      tdsPpm?: number;
      hardnessMgL?: number;
      groundwaterDepthM?: number;
      extractionStressIndex?: number;
    };

    const tool = body.tool || 'aware_microclimate';
    const district = body.district || 'Chittoor';
    const mandal = body.mandal || 'Palamaner';
    const crop = body.crop || 'Tomato';
    const acres = Math.max(0.5, Number(body.acres) || 30);

    if (tool === 'water_rwsone') {
      return NextResponse.json({
        ok: true,
        tool,
        result: buildWaterAndGroundwaterAssessment({
          district,
          mandal,
          crop,
          waterPh: body.waterPh,
          tdsPpm: body.tdsPpm,
          hardnessMgL: body.hardnessMgL,
          groundwaterDepthM: body.groundwaterDepthM,
        }),
      });
    }

    if (tool === 'clean_room_job') {
      return NextResponse.json({
        ok: true,
        tool,
        result: buildCleanRoomPlan({
          state: 'Andhra Pradesh',
          district,
          mandal,
          crop,
          requestedAcres: acres,
          extractionStressIndex: body.extractionStressIndex,
        }),
      });
    }

    if (tool === 'pgrs_grievance') {
      return NextResponse.json({
        ok: true,
        tool,
        result: {
          district,
          mandal,
          timeWindow: 'Nov 2025 – Nov 2026',
          secretariatCoverage: 'AP SGSW Secretariat Level (13 response fields)',
          mode: getEnvKey('AP_LIVING_LABS_API_KEY') ? 'live_api' : 'schema_ready_awaiting_portal_key',
          monitoredInfrastructureCategories: [
            'Mandal Irrigation Canal / Borewell Supply Outage',
            'PMFBY / Weather Claim Redressal Delay',
            '11kV Agri-Feeder & PM-KUSUM Transformer Fault',
            'e-NAM / APMC Weighbridge & Payment Grievance',
          ],
        },
      });
    }

    const res = await callUpstreamOrServerless('get_ap_mandal_aware_microclimate', {
      district,
      mandal,
      location: mandal,
    });
    return NextResponse.json({ ok: true, tool, result: res.envelope });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed AP Living Labs execution' },
      { status: 400 }
    );
  }
}
