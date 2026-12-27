import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

export const FREE_COMMUNITY_TOOLS = new Set<string>([
  'get_weather',
  'get_rainfall',
  'get_soil_profile',
  'analyze_soil',
  'search_crops',
  'recommend_crop',
  'calculate_fertilizer',
  'get_orchard_fertilizer',
  'get_irrigation_advice',
  'get_crop_calendar',
  'get_pest_disease_risk',
  'get_cropping_system_advice',
  'get_mandi_prices',
  'compare_commodities',
  'compare_markets_net_profit',
  'calculate_farm_profit',
  'find_schemes',
  'get_agri_advisory',
  'get_spray_and_air_quality',
  'diagnose_crop_symptoms',
  'ask_rice_agent',
  'detect_pest_and_disease',
  'get_cibrc_ipm_schedule',
  'audit_farmer_baseline_pnl',
  'register_farm',
  'log_farm_event',
  'get_farm_twin_status',
]);

export type LicenseTier = 'community_free' | 'pro' | 'enterprise';

export interface VerifiedLicenseResult {
  valid: boolean;
  tier: LicenseTier;
  buyer?: string;
  reason?: string;
}

function getSigningSecret(): string {
  return process.env.RICE_AUTH_SECRET || process.env.FOUNDER_LAB_PASSKEY || 'rice-bharat-dev-license-secret-change-in-prod';
}

function deriveKey(): Buffer {
  return Buffer.from(
    crypto.hkdfSync('sha256', Buffer.from(getSigningSecret(), 'utf8'), Buffer.from('rice-mcp-license-salt'), Buffer.from('rice-pro-v1'), 32)
  );
}

/**
 * Mint an HMAC-SHA256 signed Pro/Enterprise license key (`rice_pro_v1.<payload>.<sig>`).
 */
export function mintProLicenseKey(params: {
  buyer: string;
  tier?: 'pro' | 'enterprise';
  expiresInDays?: number;
}): string {
  const tier = params.tier || 'pro';
  const exp =
    params.expiresInDays && params.expiresInDays > 0
      ? Date.now() + params.expiresInDays * 86400_000
      : null;
  const payloadB64 = Buffer.from(
    JSON.stringify({ b: params.buyer.slice(0, 64), t: tier, exp, iat: Date.now() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', deriveKey()).update(payloadB64).digest('base64url');
  return `rice_pro_v1.${payloadB64}.${sig}`;
}

export function verifyProLicenseToken(token: string | null | undefined): VerifiedLicenseResult {
  if (!token) {
    return { valid: false, tier: 'community_free', reason: 'No Bearer or x-rice-license-key supplied.' };
  }
  const clean = token.trim();

  // Check static comma-separated allowlist if configured in env
  const envAllow = (process.env.RICE_MCP_PRO_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  if (envAllow.length > 0 && envAllow.includes(clean)) {
    return { valid: true, tier: 'pro', buyer: 'env-allowlisted-key' };
  }

  const parts = clean.split('.');
  if (parts.length !== 3 || parts[0] !== 'rice_pro_v1') {
    return { valid: false, tier: 'community_free', reason: 'Invalid RICE license format.' };
  }

  const [, payloadB64, sigB64] = parts;
  const expectedSig = crypto.createHmac('sha256', deriveKey()).update(payloadB64).digest();
  let suppliedSig: Buffer;
  try {
    suppliedSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return { valid: false, tier: 'community_free', reason: 'Malformed license signature.' };
  }

  if (suppliedSig.length !== expectedSig.length || !crypto.timingSafeEqual(suppliedSig, expectedSig)) {
    return { valid: false, tier: 'community_free', reason: 'License signature verification failed.' };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      b?: string;
      t?: LicenseTier;
      exp?: number | null;
    };
    if (parsed.exp && Date.now() > parsed.exp) {
      return { valid: false, tier: 'community_free', reason: 'Pro license key has expired.' };
    }
    return {
      valid: true,
      tier: parsed.t === 'enterprise' ? 'enterprise' : 'pro',
      buyer: parsed.b || 'mcpmarket-buyer',
    };
  } catch {
    return { valid: false, tier: 'community_free', reason: 'Corrupt license payload.' };
  }
}

export function extractLicenseTokenFromRequest(req: NextRequest): string | null {
  const auth = req.headers.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  const custom = req.headers.get('x-rice-license-key');
  if (custom) return custom.trim();
  const q = new URL(req.url).searchParams.get('license_key') || new URL(req.url).searchParams.get('api_key');
  return q ? q.trim() : null;
}

export function checkRpcToolAccess(toolName: string, req: NextRequest): {
  allowed: boolean;
  isFreeTool: boolean;
  license: VerifiedLicenseResult;
} {
  const isFreeTool = FREE_COMMUNITY_TOOLS.has(toolName);
  const token = extractLicenseTokenFromRequest(req);
  const license = verifyProLicenseToken(token);

  if (isFreeTool) {
    return { allowed: true, isFreeTool: true, license };
  }

  // First-party same-origin UI Studio / browser requests bypass key wall for live demos
  const secFetchSite = (req.headers.get('sec-fetch-site') || '').toLowerCase();
  const referer = req.headers.get('referer') || '';
  const isFirstPartyUi = secFetchSite === 'same-origin' || referer.includes('rice-24.vercel.app/mcp');

  return {
    allowed: license.valid || isFirstPartyUi,
    isFreeTool: false,
    license,
  };
}
