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

test('AP AI Living Labs, Sovereign AI, and MCP endpoint routes exist', () => {
  const apRoutes = [
    'src/lib/ap-living-labs.ts',
    'src/app/api/ap-living-labs/route.ts',
    'src/app/api/ap-living-labs/inference/route.ts',
    'src/app/api/ap-living-labs/dossier/route.ts',
    'src/app/api/ai/transcribe/route.ts',
    'src/app/api/chat/route.ts',
    'src/hooks/use-sovereign-voice.ts',
    'src/components/ui/plot-qr-badge.tsx',
  ];
  for (const rel of apRoutes) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing AP Sovereign file: ${rel}`);
  }
  const labsSrc = fs.readFileSync(path.join(ROOT, 'src/lib/ap-living-labs.ts'), 'utf8');
  const idCount = (labsSrc.match(/^\s+id:\s*'[^']+'/gm) || []).length;
  assert.equal(idCount, 28, `Expected 28 AP Living Labs APIs, got ${idCount}`);
});

test('All 30 marquee brand assets exist and no dead href="#" links remain', () => {
  const marqueeSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/ecosystem-marquee.tsx'), 'utf8');
  const logoPaths = [...marqueeSrc.matchAll(/logoPath:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.equal(logoPaths.length, 30, `Expected 30 brand logos in marquee, got ${logoPaths.length}`);
  for (const relPath of logoPaths) {
    const clean = relPath.replace(/^\/+/, '');
    const full = path.join(ROOT, 'public', clean);
    assert.equal(fs.existsSync(full), true, `Missing marquee brand asset: public/${clean}`);
    assert.ok(fs.statSync(full).size > 100, `Marquee brand asset looks empty: public/${clean}`);
  }

  const sectionsDir = path.join(ROOT, 'src/components/sections');
  for (const file of fs.readdirSync(sectionsDir)) {
    if (!file.endsWith('.tsx')) continue;
    const text = fs.readFileSync(path.join(sectionsDir, file), 'utf8');
    assert.equal(text.includes('href="#"'), false, `Dead href="#" link found in ${file}`);
  }
});

test('MCP 70-tool tier consistency & llms.txt alignment', () => {
  const engineSrc = fs.readFileSync(path.join(ROOT, 'src/lib/rice-mcp-engine.ts'), 'utf8');
  const tiersSrc = fs.readFileSync(path.join(ROOT, 'src/lib/mcp-tiers.ts'), 'utf8');
  const freeTools = [...tiersSrc.matchAll(/^\s+'([a-z0-9_]+)'/gm)].map((m) => m[1]);
  assert.equal(freeTools.length, 30, `Expected 30 Free Community MCP tools, got ${freeTools.length}`);
  for (const toolName of freeTools) {
    assert.ok(engineSrc.includes(`name: '${toolName}'`), `Free tier tool ${toolName} missing from RICE_MCP_TOOLS`);
  }
  const llmsTxt = fs.readFileSync(path.join(ROOT, 'public/llms.txt'), 'utf8');
  assert.match(llmsTxt, /30 Free Community MCP Tools/);
  assert.match(llmsTxt, /40 Commercial Pro Tools/);
  assert.match(llmsTxt, /70 Tools/);
});

test('Morning WhatsApp Brief API & Data Lake authExpired handling exist', () => {
  const briefPath = path.join(ROOT, 'src/app/api/whatsapp/morning-brief/route.ts');
  assert.equal(fs.existsSync(briefPath), true, 'Missing morning-brief API route');
  const labsApi = fs.readFileSync(path.join(ROOT, 'src/app/api/ap-living-labs/route.ts'), 'utf8');
  assert.match(labsApi, /authExpired:\s*true/);
  const showcaseSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/platform-showcase.tsx'), 'utf8');
  assert.match(showcaseSrc, /Farmer Simple \(4\)/);
});

test('AP Data Lake v1 OAuth2 lifecycle, 22 logical routes & export contract', () => {
  const authPath = path.join(ROOT, 'src/lib/ap-datalake-auth.ts');
  assert.equal(fs.existsSync(authPath), true, 'Missing ap-datalake-auth.ts');
  const authSrc = fs.readFileSync(authPath, 'utf8');
  assert.match(authSrc, /client_id.*data-lake-cli|AP_DATALAKE_CLIENT_ID\s*=\s*'data-lake-cli'/);
  assert.match(authSrc, /ap-soverign-stack/);
  assert.match(authSrc, /grant_type.*refresh_token/);

  const libsSrc = fs.readFileSync(path.join(ROOT, 'src/lib/ap-living-labs.ts'), 'utf8');
  const tableKeyMatches = [...libsSrc.matchAll(/tableKey:\s*'([a-z0-9_]+)'/g)];
  assert.equal(tableKeyMatches.length, 22, `Expected all 22 published Data Lake logical routes, got ${tableKeyMatches.length}`);

  const labsApi = fs.readFileSync(path.join(ROOT, 'src/app/api/ap-living-labs/route.ts'), 'utf8');
  assert.match(labsApi, /datalake_export/);
  assert.match(labsApi, /datalake_token_refresh/);
  assert.match(labsApi, /export\?format=\$\{exportFormat\}/);
  // Ensure prohibited server-managed keys are NOT sent in v1 /query payload
  const queryPayloadMatch = labsApi.match(/const payload:\s*Record<string, unknown>\s*=\s*\{[\s\S]*?\};/);
  assert.ok(queryPayloadMatch, 'Missing v1 query payload builder');
  assert.equal(queryPayloadMatch[0].includes('departmentId'), false, 'Do not send server-managed departmentId');
  assert.equal(queryPayloadMatch[0].includes('requestId'), false, 'Do not send server-generated requestId');
});

test('Business loophole guards & metric truth consistency across app', () => {
  const fintechSrc = fs.readFileSync(path.join(ROOT, 'src/app/api/fintech/underwrite/route.ts'), 'utf8');
  assert.match(fintechSrc, /COLD_CRATE_TREDS_70/);
  assert.match(fintechSrc, /nonCreditLockMechanisms/);

  const opsSrc = fs.readFileSync(path.join(ROOT, 'src/app/api/operations/execute/route.ts'), 'utf8');
  assert.match(opsSrc, /originSealTempC/);
  assert.match(opsSrc, /maxAllowedTransitShrinkagePct/);

  const roomSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/investor-data-room.tsx'), 'utf8');
  assert.match(roomSrc, /Bear Stress/);

  const checkDirs = ['src/app', 'src/components', 'src/lib'];
  for (const rel of checkDirs) {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|tsx)$/.test(entry.name)) {
          const txt = fs.readFileSync(full, 'utf8');
          assert.equal(txt.includes('35/35 AgriBench'), false, `Stale 35/35 AgriBench string in ${full}`);
          assert.equal(txt.includes('57 open-core'), false, `Stale 57 open-core string in ${full}`);
        }
      }
    };
    walk(path.join(ROOT, rel));
  }
});

test('OpenEnv RL MDP reward shaping, bounded yield & valid Groq model IDs', () => {
  const openEnvSrc = fs.readFileSync(path.join(ROOT, 'src/lib/openenv-farm.ts'), 'utf8');
  assert.match(openEnvSrc, /maxBiologicalQ/);
  assert.match(openEnvSrc, /replayBuffer/);
  assert.match(openEnvSrc, /getValidMacroIndices/);

  const openEnvRoute = fs.readFileSync(path.join(ROOT, 'src/app/api/openenv/farm/route.ts'), 'utf8');
  assert.equal(openEnvRoute.includes('qwen/qwen3.8-27b'), false, 'Invalid Groq model ID qwen/qwen3.8-27b must not be called');
  assert.match(openEnvRoute, /llama-3\.3-70b-versatile/);
});

test('Multi-Physics & Regional Bio-Economic Simulators (6 tools) + Pan-India Analytics', () => {
  const simApi = path.join(ROOT, 'src/app/api/simulations/run/route.ts');
  assert.equal(fs.existsSync(simApi), true, 'Missing /api/simulations/run route');
  const engineSrc = fs.readFileSync(path.join(ROOT, 'src/lib/rice-mcp-engine.ts'), 'utf8');
  for (const simTool of [
    'simulate_cold_chain_thermal',
    'simulate_drip_hydraulics_solar',
    'simulate_soil_carbon_monte_carlo',
    'simulate_mandi_arbitrage_monte_carlo',
    'simulate_regenerative_soil_transition',
    'simulate_regional_value_chain_rupee',
  ]) {
    assert.ok(engineSrc.includes(`name: '${simTool}'`), `Missing MCP descriptor ${simTool}`);
    assert.ok(engineSrc.includes(`case '${simTool}':`), `Missing MCP switch handler ${simTool}`);
  }
  const orgSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/organic-analytics-section.tsx'), 'utf8');
  assert.match(orgSrc, /ALL_PLOT_HUBS/);
  assert.match(orgSrc, /encodeURIComponent\(activePlot\.state\)/);

  const mobileSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/mobile-superapp-demo.tsx'), 'utf8');
  assert.match(mobileSrc, /Sim Lab/);
  assert.match(mobileSrc, /handlePocketRlStep/);
  assert.match(mobileSrc, /70-Tool RICE MCP/);

  const appPageSrc = fs.readFileSync(path.join(ROOT, 'src/app/app/page.tsx'), 'utf8');
  assert.match(appPageSrc, /MultiPhysicsSimulators/);
});

test('Real-world Mobile SuperApp PWA: GPS, IndexedDB offline outbox, CSV export, QR Passport & Checklist', () => {
  const kitPath = path.join(ROOT, 'src/lib/mobile-field-kit.ts');
  assert.equal(fs.existsSync(kitPath), true, 'Missing src/lib/mobile-field-kit.ts');
  const kitSrc = fs.readFileSync(kitPath, 'utf8');
  assert.match(kitSrc, /findNearestHub/);
  assert.match(kitSrc, /buildKhataCsv/);
  assert.match(kitSrc, /generatePassportQrMatrix/);

  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/manifest.json'), 'utf8'));
  assert.equal(manifest.start_url, '/app?standalone=1');
  assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length >= 4, 'PWA shortcuts missing');

  const mobileSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/mobile-superapp-demo.tsx'), 'utf8');
  for (const token of [
    'Full Field App Mode',
    'handleLocateGps',
    'enqueueOfflineMutation',
    'flushOfflineQueue',
    'handleExportKhataCsv',
    'capture="environment"',
    'Daily Field Checklist',
    'Farmer Digital Passport',
  ]) {
    assert.ok(mobileSrc.includes(token), `Missing real-world mobile token: ${token}`);
  }
});

test('Every ₹100 Breakdown & Startup Offers + Services sections mounted cleanly', () => {
  const rupeeSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/rupee-hundred-breakdown.tsx'), 'utf8');
  assert.match(rupeeSrc, /id="rupee-100"/);
  assert.match(rupeeSrc, /simulateRegionalValueChainRupee/);

  const homeSrc = fs.readFileSync(path.join(ROOT, 'src/app/page.tsx'), 'utf8');
  assert.match(homeSrc, /<StartupOffersSection \/>/);
  assert.match(homeSrc, /<ProductsServicesSection \/>/);
  assert.match(homeSrc, /<RupeeHundredBreakdown \/>/);

  const roomSrc = fs.readFileSync(path.join(ROOT, 'src/components/sections/investor-data-room.tsx'), 'utf8');
  assert.match(roomSrc, /Every ₹100 Anatomy/);
  assert.match(roomSrc, /<RupeeHundredBreakdown embedded \/>/);

  const readmeSrc = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.match(readmeSrc, /How Every ₹100 Works/);
});
