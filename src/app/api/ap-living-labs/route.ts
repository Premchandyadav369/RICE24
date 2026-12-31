import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';
import {
  AP_DATALAKE_TABLES,
  AP_LIVING_LABS_CATALOGUE,
  AP_SOVEREIGN_CHAT_MODELS,
  LIVING_LABS_SUMMARY,
  buildCleanRoomPlan,
  buildMandalMicroclimateAssessment,
  buildWaterAndGroundwaterAssessment,
} from '@/lib/ap-living-labs';
import {
  LARGE_AWARE_GEO_EXPORT_ROUTES,
  exchangeDataLakeRefreshToken,
  getDataLakeAuthStatus,
  getDataLakeBaseUrl,
  normalizeDataLakePurpose,
  resolveDataLakeAccessToken,
  revokeDataLakeSession,
  sanitizeDataLakeFilters,
} from '@/lib/ap-datalake-auth';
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
  const infKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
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
      apSovereignInferenceConfigured: Boolean(infKey),
      sovereignModels: AP_SOVEREIGN_CHAT_MODELS.map((m) => m.id),
      mode: infKey || (apiKey && baseUrl) ? 'live_ap_sovereign_ready' : 'hybrid_catalogue_and_open_meteo',
      weatherBackingSource: weatherSource,
      datalakeAuth: getDataLakeAuthStatus(),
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
      tableKey?: string;
      dlToken?: string;
      refreshToken?: string;
      purpose?: string;
      filters?: Record<string, unknown>;
      pageToken?: string;
      format?: 'json' | 'xlsx';
    };

    const tool = body.tool || 'aware_microclimate';
    const district = body.district || 'Chittoor';
    const mandal = body.mandal || 'Palamaner';
    const crop = body.crop || 'Tomato';
    const acres = Math.max(0.5, Number(body.acres) || 30);

    if (tool === 'datalake_token_refresh') {
      const rt = (body.refreshToken || getEnvKey('AP_LIVING_LABS_REFRESH_TOKEN')).trim();
      if (!rt) {
        return NextResponse.json({
          ok: false,
          error: 'No refresh_token supplied and AP_LIVING_LABS_REFRESH_TOKEN is unset on server.',
          authStatus: getDataLakeAuthStatus(),
        }, { status: 400 });
      }
      try {
        const minted = await exchangeDataLakeRefreshToken(rt);
        return NextResponse.json({
          ok: true,
          tool,
          expiresInSec: minted.expiresInSec,
          refreshExpiresInSec: minted.refreshExpiresInSec,
          hasRefreshToken: minted.hasRefreshToken,
          authStatus: getDataLakeAuthStatus(),
          note: 'New short-lived Data Lake access token cached securely in server memory only.',
        });
      } catch (err) {
        return NextResponse.json({
          ok: false,
          tool,
          authExpired: true,
          error: err instanceof Error ? err.message : 'Refresh grant failed',
          authStatus: getDataLakeAuthStatus(),
        }, { status: 401 });
      }
    }

    if (tool === 'datalake_token_revoke') {
      const revoked = await revokeDataLakeSession(body.refreshToken);
      return NextResponse.json({
        ...revoked,
        tool,
        authStatus: getDataLakeAuthStatus(),
      });
    }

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

    if (tool === 'datalake_list') {
      const base = getDataLakeBaseUrl();
      let resolved = await resolveDataLakeAccessToken({ overrideBearerToken: body.dlToken });
      if (!resolved.token) {
        return NextResponse.json({
          ok: false,
          authExpired: true,
          authStatus: getDataLakeAuthStatus(),
          nextStep:
            'Paste a fresh Bearer access token or Keycloak refresh_token above, configure AP_LIVING_LABS_USERNAME/PASSWORD in server .env, or request an organizational key at ailivinglabs.ap.gov.in.',
          mappedPreview: { tablesCount: AP_DATALAKE_TABLES.length, tables: AP_DATALAKE_TABLES },
        }, { status: 400 });
      }
      let upstream = await fetch(`${base}/api/v1/datasets`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${resolved.token}` },
        signal: AbortSignal.timeout(12000),
      });
      if ((upstream.status === 401 || upstream.status === 403) && !body.dlToken) {
        const retried = await resolveDataLakeAccessToken({ forceRefresh: true });
        if (retried.token && retried.token !== resolved.token) {
          resolved = retried;
          upstream = await fetch(`${base}/api/v1/datasets`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${resolved.token}` },
            signal: AbortSignal.timeout(12000),
          });
        }
      }
      const text = await upstream.text();
      if (upstream.status === 401 || upstream.status === 403) {
        return NextResponse.json({
          ok: false,
          status: upstream.status,
          authExpired: true,
          tokenOrigin: resolved.tokenOrigin,
          refreshAttemptError: resolved.refreshAttemptError,
          nextStep:
            '5-minute Keycloak access_token expired. Refresh via OAuth2 refresh_token (data-lake-cli, 30-min TTL), configure AP_LIVING_LABS_USERNAME/PASSWORD in server .env, or complete RTGS Startup Verification at ailivinglabs.ap.gov.in.',
          mappedPreview: {
            note: 'All 22 published production Data Lake routes are mapped below in RICE24:',
            tablesCount: AP_DATALAKE_TABLES.length,
            tables: AP_DATALAKE_TABLES,
          },
        });
      }
      return NextResponse.json({
        ok: upstream.ok,
        status: upstream.status,
        tokenOrigin: resolved.tokenOrigin,
        endpoint: '/api/v1/datasets',
        body: (() => {
          try {
            return JSON.parse(text);
          } catch {
            return text.slice(0, 600);
          }
        })(),
      });
    }

    if (tool === 'datalake_query' || tool === 'datalake_export') {
      const base = getDataLakeBaseUrl();
      const tableKey = String(body.tableKey || AP_DATALAKE_TABLES[0].tableKey).trim();
      const tableSchema = AP_DATALAKE_TABLES.find((t) => t.tableKey === tableKey) || AP_DATALAKE_TABLES[0];
      const purpose = normalizeDataLakePurpose(body.purpose);
      const cleanFilters = sanitizeDataLakeFilters(tableKey, body.filters || {});
      const isExport = tool === 'datalake_export';
      const exportFormat = body.format === 'xlsx' ? 'xlsx' : 'json';

      if (isExport && LARGE_AWARE_GEO_EXPORT_ROUTES.has(tableKey) && Object.keys(cleanFilters).length === 0) {
        return NextResponse.json({
          ok: false,
          status: 400,
          error: 'export_filter_required',
          message: 'Apply at least one dataset filter before exporting this large AWARE geographic dataset.',
        }, { status: 400 });
      }

      let resolved = await resolveDataLakeAccessToken({ overrideBearerToken: body.dlToken });
      if (!resolved.token) {
        return NextResponse.json({
          ok: false,
          authExpired: true,
          nextStep: 'Provide a valid Data Lake Bearer token or OAuth2 refresh_token.',
          mappedPreview: tableSchema,
        }, { status: 400 });
      }

      // Per official AP Data Lake API docs: do NOT send departmentId or requestId (both are server-managed).
      const payload: Record<string, unknown> = {
        purpose,
        filters: cleanFilters,
      };
      if (!isExport && body.pageToken) {
        payload.pageToken = String(body.pageToken).trim();
      }

      const targetUrl = isExport
        ? `${base}/api/v1/datasets/${encodeURIComponent(tableKey)}/export?format=${exportFormat}`
        : `${base}/api/v1/datasets/${encodeURIComponent(tableKey)}/query`;

      let upstream = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resolved.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });

      if ((upstream.status === 401 || upstream.status === 403) && !body.dlToken) {
        const retried = await resolveDataLakeAccessToken({ forceRefresh: true });
        if (retried.token && retried.token !== resolved.token) {
          resolved = retried;
          upstream = await fetch(targetUrl, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resolved.token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(20000),
          });
        }
      }

      if (upstream.status === 401 || upstream.status === 403) {
        return NextResponse.json({
          ok: false,
          status: upstream.status,
          authExpired: true,
          tokenOrigin: resolved.tokenOrigin,
          refreshAttemptError: resolved.refreshAttemptError,
          tableKey,
          purposeSent: purpose,
          nextStep:
            '5-minute Keycloak access_token expired. Refresh via OAuth2 refresh_token (data-lake-cli), configure AP_LIVING_LABS_USERNAME/PASSWORD in server .env, or complete RTGS Startup Verification at ailivinglabs.ap.gov.in.',
          mappedPreview: {
            tableSchema,
            hybridFallback: buildMandalMicroclimateAssessment({
              district,
              mandal,
              tempC: 26.5,
              humidityPct: 64,
              windKmh: 8.8,
              rain24hMm: 0,
            }),
          },
        });
      }

      if (isExport && upstream.ok && exportFormat === 'xlsx') {
        const buf = await upstream.arrayBuffer();
        return new NextResponse(buf, {
          status: 200,
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="${tableKey.replace(/[^a-zA-Z0-9_-]/g, '_')}.xlsx"`,
          },
        });
      }

      const text = await upstream.text();
      return NextResponse.json({
        ok: upstream.ok,
        status: upstream.status,
        tokenOrigin: resolved.tokenOrigin,
        tableKey,
        purposeSent: purpose,
        body: (() => {
          try {
            return JSON.parse(text);
          } catch {
            return text.slice(0, 600);
          }
        })(),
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
