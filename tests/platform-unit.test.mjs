import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('India states GeoJSON integrity (udit-001/india-maps-data)', () => {
  const geoPath = path.join(ROOT, 'public/data/india-states.geojson');
  assert.equal(fs.existsSync(geoPath), true, 'public/data/india-states.geojson must exist');
  const geo = JSON.parse(fs.readFileSync(geoPath, 'utf8'));
  assert.equal(geo.type, 'FeatureCollection');
  assert.equal(geo.features.length, 760, 'Expected 760 normalized districts/features');
  const states = new Set(geo.features.map((f) => f.properties?.st_nm).filter(Boolean));
  assert.ok(states.size >= 36, `Expected >=36 states/UTs, got ${states.size}`);
  for (const required of ['Punjab', 'Haryana', 'Maharashtra', 'Assam', 'Andhra Pradesh', 'Gujarat']) {
    assert.ok(states.has(required), `Missing required state: ${required}`);
  }
});

test('Offline PWA manifest & Service Worker present', () => {
  const swPath = path.join(ROOT, 'public/sw.js');
  const manifestPath = path.join(ROOT, 'public/manifest.json');
  assert.equal(fs.existsSync(swPath), true, 'public/sw.js must exist');
  assert.equal(fs.existsSync(manifestPath), true, 'public/manifest.json must exist');
  const swText = fs.readFileSync(swPath, 'utf8');
  assert.match(swText, /addEventListener\('fetch'/);
  assert.match(swText, /india-states\.geojson/);
});

test('Pathology catalog keeps CIBRC banned-molecule hygiene', () => {
  const catalogSrc = fs.readFileSync(path.join(ROOT, 'src/lib/plant-pathology-catalog.ts'), 'utf8');
  const fallbackLines = catalogSrc
    .split('\n')
    .filter((l) => l.includes('chemicalFallback:'));
  assert.ok(fallbackLines.length >= 28, `Expected >=28 pathology protocols, found ${fallbackLines.length}`);
  const banned = ['monocrotophos', 'endosulfan', 'phorate', 'carbaryl', 'carbofuran'];
  for (const line of fallbackLines) {
    const lower = line.toLowerCase();
    for (const term of banned) {
      assert.equal(lower.includes(term), false, `Banned term ${term} found in fallback: ${line}`);
    }
  }
});

test('Core production API routes & Investor Data Room exist cleanly', () => {
  const requiredFiles = [
    'src/app/api/auth/session/route.ts',
    'src/app/api/auth/oauth/route.ts',
    'src/app/api/auth/callback/route.ts',
    'src/app/api/whatsapp/webhook/route.ts',
    'src/app/api/fintech/underwrite/route.ts',
    'src/app/api/investors/ic-qa/route.ts',
    'src/app/api/operations/execute/route.ts',
    'src/app/api/leaf-diagnose/route.ts',
    'src/app/api/rice-mcp/route.ts',
    'src/app/api/agritech/absorber/route.ts',
    'src/app/api/supabase/capabilities/route.ts',
    'src/app/investors/page.tsx',
    'src/lib/geo-shc-parser.ts',
    'src/lib/quantum-agri-qubo.ts',
    'src/lib/countries.ts',
    'src/lib/crypto-seal.ts',
    'src/lib/mcp-license.ts',
    'src/lib/supabase-auth-server.ts',
    'mcpmarket-launch-kit/MCPMARKET_PRICING_GUIDE.md',
    'mcpmarket-launch-kit/rice-agri-export-carbon.SKILL.md',
    'mcpmarket-launch-kit/rice-quantum-antiglut-fpo.SKILL.md',
    'mcpmarket-launch-kit/mcpmarket-toolkit.json',
    'scripts/mint-mcp-license.mjs',
    'src/components/ui/country-flag.tsx',
    'src/lib/offline-queue.ts',
    'src/lib/rice-persistent-store.ts',
    'src/lib/agritech-absorber-engine.ts',
    'src/lib/rice-plotting-engine.ts',
    'src/components/sections/competitor-absorber-suite.tsx',
    'src/components/sections/investor-moat-fortress.tsx',
    'src/components/sections/state-user-workflows-supabase.tsx',
    'src/components/sections/faq-contact-suite.tsx',
    'src/components/sections/mcp-visual-gallery.tsx',
  ];
  for (const rel of requiredFiles) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing required file: ${rel}`);
  }
});
