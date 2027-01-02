import fs from 'node:fs';
import path from 'node:path';

export interface SiteRouteDoc {
  slug: string;
  title: string;
  category: 'Page' | 'Mobile App' | 'Workspace Tab' | 'Investor & Tech' | 'API';
  summary: string;
  highlights: string[];
  keywords: string[];
}

export const SITE_ROUTES_INDEX: SiteRouteDoc[] = [
  {
    slug: '/',
    title: 'RICE Bharat Home & Farmer Decision OS',
    category: 'Page',
    summary:
      'Farmer-first operating system homepage uniting 27 agronomy, GIS, physics-sim, mandi, weather, schemes, fintech, and soil workspaces (plus 4-step Farmer Simple Mode) in 5 languages (EN, TE, HI, TA, KN).',
    highlights: [
      'Persona switcher in Hero (Farmer & FPO, B2B & Export Buyer, NBFC & Insurer, Investor & Partner)',
      'Live 25-workspace Operating Desk (#platform), 15 ICAR Zone Atlas (#india-revolution), Live OpenWeather & ET0 station (#weather-dashboard)',
      '12-Month Farm P&L Audit & 30–50 acre FPO Pilot Onboarding (#pilot)',
    ],
    keywords: ['home', 'farmer', 'decision desk', 'landing', 'weather', 'states', 'icar', 'pilot', 'faq', 'team'],
  },
  {
    slug: '/services',
    title: 'Our Services — Field Infrastructure, Solar Cold, Drones, WHR & B2B Trade',
    category: 'Page',
    summary:
      'Interactive hub-aware services catalog covering 10 km solar cold rooms, WDRA silos, 10L bio-drones, 45HP tractors, 70% e-NWR working capital, shared reefers, FCO bulk inputs, and 70-tool MCP APIs.',
    highlights: [
      'Instant dispatch slip reservations via POST /api/operations/execute (Cold, Drone, Tractor, Reefer, Input Pool)',
      'Also mounted on /#services right alongside What RICE Offers (/#offers)',
    ],
    keywords: ['services', 'our services', 'what we offer', 'cold storage', 'drone', 'tractor', 'whr', 'reefer', 'chc'],
  },
  {
    slug: '/#rupee-100',
    title: 'Every ₹100 Audited — Normal Spend vs. RICE Loop & Startup Capital',
    category: 'Investor & Tech',
    summary:
      'Transparent ₹100 breakdown comparing traditional retail consumer food rupees (₹38 vs ₹67 farmer share on horticulture), on-farm cost/debt outflows (₹16 vs ₹70 net kept), and how RICE deploys every ₹100 of platform revenue and seed capital.',
    highlights: [
      'Retail ₹100 Split driven live by simulateRegionalValueChainRupee across all 24 hubs',
      'Also embedded inside Investor Data Room (/investors tab 03B)',
    ],
    keywords: ['100 rupees', 'rupee 100', 'unit economics', 'how rice uses', 'use of funds', 'spend breakdown', 'margin'],
  },
  {
    slug: '/app',
    title: 'RICE Mobile SuperApp & B2B Enterprise Terminal (iPhone Pro Demo)',
    category: 'Mobile App',
    summary:
      'Interactive iPhone Pro simulator running three synced pocket modes: Normal Farmer App, FPO Cluster OS, and B2B Corporate Buyer OS, wired live to backend APIs.',
    highlights: [
      'Farmer App: 4-Cashflow Acre Wallet, Leaf AI Photo Scan (/api/leaf-diagnose), Voice Khata (/api/khata), Tank-Mix Doser (15L/200L), 70% WHR + Solar Cold + PM-KUSUM, CHC Drone/Tractor + PMFBY + B2B lot commits, and Pocket Sim Lab (RL + Cold/Drip + Soil/Mandi + Anti-Glut)',
      'FPO Cluster OS: Anti-Glut sowing window lock, Bulk Urea/DAP/Bio-Kit Indent Pool (FCO PoS), Shared EV Reefer, NPCI DBT Dividend Audit, 280 enrolled farms, and Cluster Sim Lab',
      'B2B Buyer OS & Full Simulators: Broadcast Corporate RFQs, Pre-Dispatch QC Assay + E-Way Bill + T+0 UPI Settlement, APEDA QR Traceability, Scope 3 Carbon MRV, 4.05x Vertical SaaS + Fintech Take-Rate, plus full-width Multi-Physics & Monte Carlo Lab',
    ],
    keywords: ['app', 'mobile', 'iphone', 'b2b', 'fpo', 'farmer app', 'rfq', 'eway', 'khata', 'whr', 'scan', 'superapp', 'tank mix', 'indent'],
  },
  {
    slug: '/digital-twin',
    title: '6-Reality Farm Land Digital Twin',
    category: 'Page',
    summary:
      'Simulates a selected plot or custom crop across 6 parallel climate, drought, flood, solar-agrivoltaic, cold-chain, and market scenarios.',
    highlights: [
      'Supports 24+ hubs and all crops across 15 ICAR Agro-Climatic Zones',
      'Computes FAO-56 ET0 water budgets, yield sensitivity, and distress vs. cold-hold profit swings',
    ],
    keywords: ['digital twin', 'simulation', '3d', 'drought', 'flood', 'agrivoltaic', 'solar', 'climate', 'reality'],
  },
  {
    slug: '/mcp',
    title: 'RICE MCP Studio — 70 Open-Core Agricultural Intelligence Tools',
    category: 'Investor & Tech',
    summary:
      'Interactive Model Context Protocol studio (`uvx rice-mcp`, JSON-RPC 2.0 at /api/rice-mcp/rpc) with 30 free community tools (incl. AP AI Living Labs AWARE/RWSOne + global FAO-56/FAO-33) and 40 commercial Pro tools (incl. 6 Multi-Physics & Bio-Economic Simulators, Clean Room, PGRS, OGC GeoJSON/EUDR, ISOBUS VRA), 15/15 AgriBench, and Claude/Cursor/VS Code/Vercel AI SDK integration.',
    highlights: [
      'Weather & Satellite (Sentinel-2 STAC, Open-Meteo, NASA POWER), Soil & NPK, PlantVillage + IP102 pathology, AGMARKNET mandis, IoT VPD/VRA, EUDR, Parametric Insurance, Vector SVG plotters',
      'JSON-RPC 2.0 endpoint: POST /api/rice-mcp/rpc',
    ],
    keywords: ['mcp', 'tools', 'rice-mcp', 'json-rpc', 'claude', 'cursor', 'agribench', 'sentinel', 'developer', 'open source', 'uvx'],
  },
  {
    slug: '/investors',
    title: 'Institutional Investor Data Room & Moats',
    category: 'Investor & Tech',
    summary:
      'Institutional pitch deck, TAM/SAM/SOM analysis, 4-year cluster ARR modeler, embedded fintech take-rate waterfall (3.4x–4.05x), compounding moats, Supabase architecture, and mentor credentials (Dr. Rajarshi Sarkar, VIT-AP).',
    highlights: [
      '4 Compounding Cashflows per Pooled Acre without land title alienation',
      'Zero-to-One moats, competitor matrix, and transparent pre-LOI / active 30–50 acre FPO field gate disclosure',
    ],
    keywords: ['investors', 'pitch', 'deck', 'tam', 'sam', 'som', 'arr', 'moat', 'valuation', 'supabase', 'rajarshi sarkar', 'vit-ap'],
  },
  {
    slug: '/investors#game-theory',
    title: 'Anti-Glut Game Theory & IBM Quantum QUBO Simulator',
    category: 'Investor & Tech',
    summary:
      'Interactive Rosenthal Congestion Game + Stackelberg allocation simulator preventing synchronized crop crashes, paired with verified IBM Quantum `ibm_kingston` Heron r2 12-qubit QAOA run (Job dco870e3bgfs73dvovjg).',
    highlights: [
      'Balances crop diversity, staggered harvest weeks (W0/W1/W2), cold chambers, and B2B forward locks',
      'Hardware-verified 734/2,048 exact ground-state hits (35.84%, 1,468x over uniform random) on 156-qubit Heron r2',
    ],
    keywords: ['game theory', 'anti-glut', 'nash', 'stackelberg', 'cobweb', 'quantum', 'ibm', 'qubo', 'kingston', 'heron'],
  },
  {
    slug: '/#platform?tab=mandi',
    title: 'All-India AGMARKNET Mandi Realization & Arbitrage Engine',
    category: 'Workspace Tab',
    summary:
      'Live pan-India crop modal prices scored against CACP MSP, transport/OSRM haulage costs, and Groq AI Sell/Hold guidance.',
    highlights: ['Net-after-transport comparison across mandis', 'Interactive AGMARKNET commodity filters'],
    keywords: ['mandi', 'agmarknet', 'price', 'msp', 'cacp', 'arbitrage', 'sell', 'hold', 'tomato', 'onion', 'chilli', 'paddy'],
  },
  {
    slug: '/#platform?tab=ops',
    title: 'Spray Window, Leaf Pathology Doctor & Cold Storage Workbench',
    category: 'Workspace Tab',
    summary:
      '24h wind-drift spray window safety + RGB lesion + Gemini/Groq/ICAR plant pathology triage (CIBRC-compliant).',
    highlights: ['Upload real leaf photos or run quick specimens', 'Automatically scrubs CIBRC-banned molecules'],
    keywords: ['spray', 'leaf', 'disease', 'pest', 'blight', 'cibrc', 'cold store', 'pathology', 'fungal'],
  },
  {
    slug: '/#platform?tab=fintech',
    title: 'Embedded Fintech, 70% WHR Credit & Take-Rate Studio',
    category: 'Workspace Tab',
    summary:
      'Computes formal e-NWR / buyer-backed cold-crate 70% credit limits vs 36% informal sahukar debt alongside cluster take-rate economics.',
    highlights: ['Avoids distress harvest dumping', 'Dual collateral tracks: WDRA statutory e-NWR for grains vs Cold-Crate PO finance for perishables'],
    keywords: ['whr', 'loan', 'credit', 'kcc', 'fintech', 'enwr', 'sahukar', 'collateral', 'bnpl', 'escrow'],
  },
  {
    slug: '/#pilot',
    title: '12-Month Farm P&L Baseline Auditor & FPO Pilot Onboarding',
    category: 'Page',
    summary:
      'Capture real 12-month farmer pumping, fertilizer, and spoilage spend and submit FPO/buyer/partner pilot requests via /api/pilot.',
    highlights: [
      '12-Month Farm P&L Audit & Live Field Discovery Gate tracker synced to Supabase',
      'Direct helpline +91 90308 22369 and rice140624@gmail.com',
    ],
    keywords: ['pilot', 'contact', 'fpo', 'loI', 'onboarding', 'pnl', 'helpline', 'phone', 'whatsapp'],
  },
  {
    slug: '/#platform?tab=ap-living-labs',
    title: 'AP AI Living Labs — 28 APIs, 22 Data Lake Routes & Sovereign AI',
    category: 'Workspace Tab',
    summary:
      'Connects AP RTGS AWARE microclimate, RWSOne 87-field water chemistry, Data Clean Room, Sarvam-30B / Gemma-4-31B inference, and 22 Data Lake v1 query/export routes with Keycloak OAuth2 auto-refresh.',
    highlights: [
      'Supports OAuth2 data-lake-cli refresh_token flow, JSON/XLSX exports, and 06:00 IST Morning WhatsApp Brief dispatch (/api/whatsapp/morning-brief)',
    ],
    keywords: ['living labs', 'ap', 'andhra', 'aware', 'rwsone', 'datalake', 'sarvam', 'gemma', 'whatsapp', 'morning brief', 'xlsx'],
  },
];

let cachedLlmsTxt: string | null = null;

export function getLlmsTxtContent(): string {
  if (cachedLlmsTxt !== null) return cachedLlmsTxt;
  try {
    const filePath = path.join(process.cwd(), 'public', 'llms.txt');
    cachedLlmsTxt = fs.readFileSync(filePath, 'utf8');
  } catch {
    cachedLlmsTxt = '';
  }
  return cachedLlmsTxt;
}

export function getCompactSiteManifestPrompt(): string {
  const routesList = SITE_ROUTES_INDEX.map(
    (r) => `- ${r.title} (${r.slug}): ${r.summary}`
  ).join('\n');
  return `RICE Bharat Website Map (<50 routes):\n${routesList}`;
}

export function searchSiteContent(query: string): {
  query: string;
  matches: Array<{ slug: string; title: string; category: string; summary: string; highlights: string[] }>;
} {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9_+#]+/)
    .filter((t) => t.length >= 2);

  const scored = SITE_ROUTES_INDEX.map((doc) => {
    const haystack = `${doc.slug} ${doc.title} ${doc.summary} ${doc.highlights.join(' ')} ${doc.keywords.join(' ')}`.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (doc.slug.toLowerCase().includes(term)) score += 4;
      if (doc.keywords.some((k) => k.includes(term))) score += 3;
      if (doc.title.toLowerCase().includes(term)) score += 3;
      if (haystack.includes(term)) score += 1;
    }
    return { doc, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const results = (scored.length > 0 ? scored.map((s) => s.doc) : SITE_ROUTES_INDEX.slice(0, 4)).map(
    ({ slug, title, category, summary, highlights }) => ({
      slug,
      title,
      category,
      summary,
      highlights,
    })
  );

  return { query, matches: results };
}

export function readSitePage(slug: string): {
  found: boolean;
  slug: string;
  title?: string;
  summary?: string;
  highlights?: string[];
  llmsTxtExcerpt?: string;
} {
  const normalized = slug.trim().toLowerCase();
  const matched =
    SITE_ROUTES_INDEX.find((d) => d.slug.toLowerCase() === normalized) ||
    SITE_ROUTES_INDEX.find(
      (d) => d.slug.toLowerCase().includes(normalized.replace(/^\//, '')) || normalized.includes(d.slug.toLowerCase())
    );

  const llms = getLlmsTxtContent();
  if (!matched) {
    return {
      found: false,
      slug,
      llmsTxtExcerpt: llms.slice(0, 2200),
    };
  }

  return {
    found: true,
    slug: matched.slug,
    title: matched.title,
    summary: matched.summary,
    highlights: matched.highlights,
    llmsTxtExcerpt: matched.slug === '/' ? llms.slice(0, 2200) : undefined,
  };
}
