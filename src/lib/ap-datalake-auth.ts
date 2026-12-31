import { getEnvKey } from '@/lib/env';

/**
 * Official AP AI Living Labs Keycloak Identity & OAuth2 Token Lifecycle
 * Realm: ap-soverign-stack | Client: data-lake-cli | Scope: openid profile email
 * Docs: https://datalakes.ailivinglabs.ap.gov.in/docs
 *
 * Security: Password and refresh tokens are NEVER persisted in browser code or logs.
 * All exchanges run strictly server-side in trusted Node/Edge memory.
 */

export const AP_DATALAKE_AUTH_BASE =
  'https://auth.ailivinglabs.ap.gov.in/auth/realms/ap-soverign-stack/protocol/openid-connect';
export const AP_DATALAKE_CLIENT_ID = 'data-lake-cli';

export const AP_DATALAKE_PURPOSES = [
  'RESEARCH_ANONYMISED',
  'BENEFIT_DISBURSEMENT',
  'SCHEME_ELIGIBILITY_CHECK',
  'AUDIT',
  'GRIEVANCE_REDRESSAL',
  'FRAUD_INVESTIGATION',
] as const;

export type ApDataLakePurpose = (typeof AP_DATALAKE_PURPOSES)[number];

interface ServerTokenCache {
  accessToken: string;
  accessExpiresAtMs: number;
  refreshToken: string;
  refreshExpiresAtMs: number;
  source: 'password_grant' | 'refresh_grant';
}

let serverTokenCache: ServerTokenCache | null = null;

function buildAuthBase(): string {
  const configured = getEnvKey('AP_LIVING_LABS_AUTH_BASE');
  return (configured || AP_DATALAKE_AUTH_BASE).replace(/\/+$/, '');
}

export function normalizeDataLakePurpose(raw?: string): ApDataLakePurpose {
  const candidate = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '_');
  if ((AP_DATALAKE_PURPOSES as readonly string[]).includes(candidate)) {
    return candidate as ApDataLakePurpose;
  }
  return 'RESEARCH_ANONYMISED';
}

export function getDataLakeBaseUrl(): string {
  return (getEnvKey('AP_LIVING_LABS_BASE_URL') || 'https://datalakes.ailivinglabs.ap.gov.in').replace(/\/+$/, '');
}

export function getDataLakeAuthStatus() {
  const now = Date.now();
  const hasEnvPassword = Boolean(getEnvKey('AP_LIVING_LABS_USERNAME') && getEnvKey('AP_LIVING_LABS_PASSWORD'));
  const hasEnvRefresh = Boolean(getEnvKey('AP_LIVING_LABS_REFRESH_TOKEN'));
  const hasStaticJwt = Boolean(getEnvKey('AP_LIVING_LABS_API_KEY'));
  const cachedAccessValid = Boolean(serverTokenCache && serverTokenCache.accessExpiresAtMs > now + 15_000);
  const cachedRefreshValid = Boolean(serverTokenCache && serverTokenCache.refreshExpiresAtMs > now + 15_000);

  return {
    tokenEndpoint: `${buildAuthBase()}/token`,
    logoutEndpoint: `${buildAuthBase()}/logout`,
    clientId: AP_DATALAKE_CLIENT_ID,
    autoRefreshConfigured: hasEnvPassword || hasEnvRefresh || cachedRefreshValid,
    hasEnvCredentials: hasEnvPassword,
    hasEnvRefreshToken: hasEnvRefresh,
    hasStaticJwtFallback: hasStaticJwt,
    cachedAccessValid,
    cachedRefreshValid,
    accessExpiresAtIso: serverTokenCache ? new Date(serverTokenCache.accessExpiresAtMs).toISOString() : null,
    refreshExpiresAtIso: serverTokenCache ? new Date(serverTokenCache.refreshExpiresAtMs).toISOString() : null,
  };
}

function storeTokenResponse(
  json: { access_token?: string; expires_in?: number; refresh_token?: string; refresh_expires_in?: number },
  source: ServerTokenCache['source']
) {
  if (!json.access_token) {
    throw new Error('Identity endpoint did not return access_token');
  }
  const now = Date.now();
  const expiresInSec = Math.max(30, Number(json.expires_in) || 300);
  const refreshExpiresInSec = Math.max(60, Number(json.refresh_expires_in) || 1800);
  serverTokenCache = {
    accessToken: json.access_token,
    accessExpiresAtMs: now + expiresInSec * 1000,
    refreshToken: json.refresh_token || serverTokenCache?.refreshToken || '',
    refreshExpiresAtMs: now + refreshExpiresInSec * 1000,
    source,
  };
  return {
    accessToken: serverTokenCache.accessToken,
    expiresInSec,
    refreshExpiresInSec,
    hasRefreshToken: Boolean(serverTokenCache.refreshToken),
  };
}

export async function exchangeDataLakePasswordGrant(username: string, password: string) {
  const form = new URLSearchParams({
    grant_type: 'password',
    client_id: AP_DATALAKE_CLIENT_ID,
    username,
    password,
    scope: 'openid profile email',
  });
  const res = await fetch(`${buildAuthBase()}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Keycloak password grant failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const json = await res.json();
  return storeTokenResponse(json, 'password_grant');
}

export async function exchangeDataLakeRefreshToken(refreshToken: string) {
  const form = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: AP_DATALAKE_CLIENT_ID,
    refresh_token: refreshToken.trim(),
  });
  const res = await fetch(`${buildAuthBase()}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    serverTokenCache = null;
    throw new Error(`Keycloak refresh grant failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const json = await res.json();
  return storeTokenResponse(json, 'refresh_grant');
}

export async function revokeDataLakeSession(explicitRefreshToken?: string) {
  const rt = (explicitRefreshToken || serverTokenCache?.refreshToken || getEnvKey('AP_LIVING_LABS_REFRESH_TOKEN')).trim();
  serverTokenCache = null;
  if (!rt) {
    return { ok: true, status: 200, message: 'Cleared server token cache (no active refresh_token supplied).' };
  }
  const form = new URLSearchParams({
    client_id: AP_DATALAKE_CLIENT_ID,
    refresh_token: rt,
  });
  const res = await fetch(`${buildAuthBase()}/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    signal: AbortSignal.timeout(10_000),
  });
  return {
    ok: res.status === 204 || res.ok,
    status: res.status,
    message: res.status === 204 ? 'Refresh session revoked on Keycloak (204 No Content).' : `Logout returned HTTP ${res.status}`,
  };
}

/**
 * Resolves a valid Bearer access_token for datalakes.ailivinglabs.ap.gov.in:
 * 1. Explicit short-lived override token (from operator testing in Explorer)
 * 2. Cached live server access_token (within 5-min TTL)
 * 3. Server-side OAuth2 refresh_token exchange (cached or AP_LIVING_LABS_REFRESH_TOKEN)
 * 4. Server-side OAuth2 password grant (AP_LIVING_LABS_USERNAME + AP_LIVING_LABS_PASSWORD)
 * 5. Static AP_LIVING_LABS_API_KEY fallback
 */
export async function resolveDataLakeAccessToken(opts?: {
  overrideBearerToken?: string;
  forceRefresh?: boolean;
}): Promise<{ token: string; tokenOrigin: string; refreshAttemptError?: string }> {
  const override = (opts?.overrideBearerToken || '').trim();
  if (override && !opts?.forceRefresh) {
    return { token: override, tokenOrigin: 'operator_bearer_override' };
  }

  const now = Date.now();
  if (!opts?.forceRefresh && serverTokenCache && serverTokenCache.accessExpiresAtMs > now + 20_000) {
    return { token: serverTokenCache.accessToken, tokenOrigin: `server_cache_${serverTokenCache.source}` };
  }

  let refreshError: string | undefined;
  const candidateRefresh = (
    (serverTokenCache && serverTokenCache.refreshExpiresAtMs > now + 15_000 ? serverTokenCache.refreshToken : '') ||
    getEnvKey('AP_LIVING_LABS_REFRESH_TOKEN')
  ).trim();

  if (candidateRefresh) {
    try {
      const minted = await exchangeDataLakeRefreshToken(candidateRefresh);
      return { token: minted.accessToken, tokenOrigin: 'auto_refreshed_via_oauth2' };
    } catch (err) {
      refreshError = err instanceof Error ? err.message : String(err);
    }
  }

  const username = getEnvKey('AP_LIVING_LABS_USERNAME').trim();
  const password = getEnvKey('AP_LIVING_LABS_PASSWORD').trim();
  if (username && password) {
    try {
      const minted = await exchangeDataLakePasswordGrant(username, password);
      return { token: minted.accessToken, tokenOrigin: 'auto_minted_password_grant' };
    } catch (err) {
      refreshError = err instanceof Error ? err.message : String(err);
    }
  }

  const envStatic = getEnvKey('AP_LIVING_LABS_API_KEY').trim();
  return {
    token: override || envStatic,
    tokenOrigin: envStatic ? 'env_static_jwt' : 'none',
    refreshAttemptError: refreshError,
  };
}

/**
 * Known upstream Data Lake API constraints documented on datalakes.ailivinglabs.ap.gov.in/docs:
 * - AWARE geography exports require at least one non-empty filter (else 400 export_filter_required).
 * - Modulecounts tables currently fail with HTTP 500 if `module_uuid` filter is sent.
 */
export const LARGE_AWARE_GEO_EXPORT_ROUTES = new Set([
  'aware_district_geo_api',
  'aware_assembly_geo_api',
  'aware_mandal_geo_api',
  'aware_village_geo_api',
]);

export const MODULE_UUID_UPSTREAM_500_ROUTES = new Set([
  'aware_aqua_culture_modulecounts_api',
  'aware_cold_wave_coverage_alerts_modulecounts_api',
  'aware_flood_warning_modulecounts_api',
]);

export function sanitizeDataLakeFilters(tableKey: string, filters: Record<string, unknown> = {}): Record<string, unknown> {
  const clean = { ...filters };
  if (MODULE_UUID_UPSTREAM_500_ROUTES.has(tableKey) && 'module_uuid' in clean) {
    delete clean.module_uuid;
  }
  return clean;
}
