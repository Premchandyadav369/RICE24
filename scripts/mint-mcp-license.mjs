#!/usr/bin/env node
/**
 * Mint an HMAC-SHA256 signed Pro / Enterprise RICE MCP license key for MCPMarketHUB buyers.
 * Usage:
 *   node scripts/mint-mcp-license.mjs --buyer "acme-agritech" --tier pro --days 365
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Load local .env if present
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const buyer = getArg('--buyer', 'mcpmarket-customer');
const tier = getArg('--tier', 'pro') === 'enterprise' ? 'enterprise' : 'pro';
const days = Number(getArg('--days', '365'));

const secret = process.env.RICE_AUTH_SECRET || process.env.FOUNDER_LAB_PASSKEY;
if (!secret) {
  console.error('Error: Set RICE_AUTH_SECRET in .env or environment before minting production keys.');
  process.exit(1);
}

const derived = Buffer.from(
  crypto.hkdfSync('sha256', Buffer.from(secret, 'utf8'), Buffer.from('rice-mcp-license-salt'), Buffer.from('rice-pro-v1'), 32)
);
const exp = Number.isFinite(days) && days > 0 ? Date.now() + days * 86400_000 : null;
const payloadB64 = Buffer.from(
  JSON.stringify({ b: buyer.slice(0, 64), t: tier, exp, iat: Date.now() }),
  'utf8'
).toString('base64url');
const sig = crypto.createHmac('sha256', derived).update(payloadB64).digest('base64url');

const key = `rice_pro_v1.${payloadB64}.${sig}`;
console.log(JSON.stringify({ buyer, tier, expiresAt: exp ? new Date(exp).toISOString() : 'never', licenseKey: key }, null, 2));
