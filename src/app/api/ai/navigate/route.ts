import { NextRequest, NextResponse } from 'next/server';
import { getAiLanguageInstruction, isAppLang, LANG_META, type AppLang } from '@/lib/i18n';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

export interface NavAction {
  label: string;
  labelTe?: string;
  href?: string;
  workspaceTab?: string;
  appPersona?: 'farmer' | 'fpo' | 'b2b';
  appTab?: string;
  hubId?: string;
}

const GROQ_NAV_MODELS = [
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
] as const;

const PLATFORM_MAP_SUMMARY = `
RICE Bharat Platform Navigation Map:
ROUTES:
- "/" : Farmer & FPO OS Home (27 workspaces in #platform + 4-Step Farmer Simple Mode, 15 ICAR Zone Atlas #india-revolution, Live Weather #weather-dashboard, Profit Calculators, P&L Audit & FPO Pilot #pilot, FAQ & Helpline #faq, Team #team).
- "/app" : Interactive Dual/Triple-Mode iPhone 16 Pro SuperApp Simulator + 6 Full Multi-Physics Simulators:
  * appPersona="farmer" tabs: "home" (4-Cashflow Wallet, Weather, Crop/Mandi), "scan" (Leaf AI Doctor photo scan), "khata" (Plot Khata & Tank-Mix), "finance" (70% WHR & Solar Cold + PM-KUSUM), "services" (CHC Drone/Tractor & B2B Lot Commit + Govt Schemes), "sim" (Pocket RL + Cold/Drip + Soil/Mandi + Anti-Glut Sim Lab)
  * appPersona="fpo" tabs: "sowing" (Anti-Glut Cluster Lock), "pool" (Bulk Urea/DAP/Bio-Kit Indent), "fleet" (Solar Cold Grid & Shared EV Reefer), "dividend" (NPCI DBT Audit & Carbon MRV), "members" (Farmer Onboarding & QR Passports), "sim" (Cluster Simulation Lab)
  * appPersona="b2b" tabs: "rfq" (Corporate Buyer RFQ & E-Way Assay T+0 UPI), "trace" (APEDA Farm-to-Port QR & QC Seal), "logistics" (Reefer Tracking), "esg" (Scope 3 Carbon & Solar Audit), "settlement" (Vertical SaaS + Embedded Fintech Take-Rate 3.4x-4x), "sim" (Sourcing & Cold Frontier Sim Lab)
- "/digital-twin" : 6-Reality Farm Land Digital Twin simulator.
- "/mcp" : Open-Core RICE MCP Studio (70 tools, 15/15 AgriBench, uvx rice-mcp, 30 Free Community + 40 Pro tools incl. 6 Multi-Physics & Bio Simulators).
- "/investors" : Institutional Investor Data Room, TAM/SAM/SOM, ARR modeler, Moats & Architecture.
- "/investors#game-theory" : Interactive Multi-Variable Anti-Glut Game Theory & QUBO Simulator.

HOMEPAGE WORKSPACES ("/#platform" with workspaceTab):
- "decision" (Farmer Decision Desk), "gis" (India GIS & OSRM), "ontology" (Palantir NASA POWER), "intel" (All-India GDD & MSP), "agronomy" (s4ag 49 Rules), "modern" (Polyhouse/Drip ROI), "ops" (Spray & Leaf Doctor), "mandi" (AGMARKNET Mandi Prices), "voice" (Telugu Voice & Farm Passport), "planner" (AI Crop Advisor), "schemes" (PMFBY & State Schemes), "khata" (Offline Khata & Dairy), "b2b" (Buyer RFQs & CHC), "enterprise" (FPO QR & Carbon), "telemetry" (NDVI & e-NAM Assay), "soil-arbitrage" (NPK & Arbitrage), "farming" (Nursery & Rotation), "inputs-plotter" (CIBRC & Field Plotter), "customer-ops" (Customer Ops Desk), "fintech" (70% WHR & Take-Rate Studio), "rural-utils" (PM-KUSUM Solar & Bio-Prep), "gmaps" (Google Maps Satellite).

SUPPORTED SAMPLE HUB IDS (hubId):
palamaner, madanapalle, chittoor, guntur, nizamabad, warangal, thanjavur, erode, pollachi, kolar, nashik, karnal, ludhiana, indore, jorhat.
`;

function buildDeterministicFallback(query: string, lang: AppLang): {
  answer: string;
  actions: NavAction[];
} {
  const q = query.toLowerCase();
  const isTe = lang === 'te';

  if (/(b2b|buyer|rfq|eway|e-way|corporate|take.?rate|escrow|wholesale)/.test(q)) {
    return {
      answer: isTe
        ? 'B2B కొనుగోలుదారుల RFQ బోర్డ్, ప్రీ-డిస్పాచ్ QC & E-Way బిల్లు, మరియు Embedded Fintech Take-Rate చూడటానికి మొబైల్ సూపర్-యాప్ B2B టెర్మినల్ తెరుస్తున్నాను.'
        : 'Opening the B2B Corporate & Buyer Terminal inside our iPhone 16 Pro SuperApp simulator, where you can post RFQs, run QC assays with E-Way clearance, and view T+0 UPI settlements.',
      actions: [
        { label: 'Open B2B Buyer Terminal', labelTe: 'B2B టెర్మినల్ తెరవండి', href: '/app', appPersona: 'b2b', appTab: 'rfq' },
        { label: 'View B2B Take-Rate (4.05x)', labelTe: 'B2B టేక్-రేట్ చూడండి', href: '/app', appPersona: 'b2b', appTab: 'settlement' },
        { label: 'Desktop B2B & RFQ Desk', labelTe: 'డెస్క్‌టాప్ B2B డెస్క్', href: '/#platform', workspaceTab: 'b2b' },
      ],
    };
  }

  if (/(fpo|cluster|pool|urea|dap|dividend|dbt|indent|co-?op)/.test(q)) {
    return {
      answer: isTe
        ? 'FPO క్లస్టర్ మేనేజర్ యాప్ ద్వారా ఉమ్మడి ఎరువుల పూల్ (Indent), NPCI DBT డివిడెండ్ ఆడిట్ మరియు యాంటీ-గ్లట్ విత్తన లాక్‌ను ఉపయోగించవచ్చు.'
        : 'Use the FPO & Cluster OS mode inside the mobile app for bulk fertilizer indent pooling, NPCI DBT dividend audits, and cluster sowing locks.',
      actions: [
        { label: 'Open FPO Cluster App', labelTe: 'FPO క్లస్టర్ యాప్', href: '/app', appPersona: 'fpo', appTab: 'pool' },
        { label: 'FPO Customer Ops Desk', labelTe: 'FPO ఆప్స్ డెస్క్', href: '/#platform', workspaceTab: 'customer-ops' },
      ],
    };
  }

  if (/(leaf|pest|disease|blight|spot|spray|scan|doctor|worm)/.test(q)) {
    return {
      answer: isTe
        ? 'ఆకు ఫోటో స్కాన్ చేసి వ్యాధిని గుర్తించడానికి మరియు CIBRC సురక్షిత బయో-స్ప్రే మోతాదు పొందడానికి Leaf AI స్కానర్ లేదా Field Ops తెరవండి.'
        : 'Jump directly to our Leaf AI Doctor in the Farmer SuperApp or the Field Ops Pathology Workbench to diagnose crop diseases with live weather-safe spray timing.',
      actions: [
        { label: 'Open Leaf AI Scanner (Mobile)', labelTe: 'ఆకు AI స్కానర్', href: '/app', appPersona: 'farmer', appTab: 'scan' },
        { label: 'Desktop Spray & Leaf Triage', labelTe: 'డెస్క్‌టాప్ వ్యాధి నిర్ధారణ', href: '/#platform', workspaceTab: 'ops' },
      ],
    };
  }

  if (/(khata|ledger|expense|income|profit|tank|fertilizer|soil)/.test(q)) {
    return {
      answer: isTe
        ? 'రైతు ఖాతా లెడ్జర్, 15L/200L ట్యాంక్-మిక్స్ మరియు భూసార పరీక్ష NPK గణన కోసం కింది లింకులను వాడండి.'
        : 'Manage real-time farm expenses/income in Plot Khata, calculate tank-mix doses, or balance Soil Health Card NPK levels.',
      actions: [
        { label: 'Open Plot Khata (Mobile)', labelTe: 'ప్లాట్ ఖాతా తెరవండి', href: '/app', appPersona: 'farmer', appTab: 'khata' },
        { label: 'Soil NPK & Arbitrage Desk', labelTe: 'భూసార NPK డెస్క్', href: '/#platform', workspaceTab: 'soil-arbitrage' },
      ],
    };
  }

  if (/(whr|loan|credit|kcc|cold|storage|finance|bnpl|solar|kusum)/.test(q)) {
    return {
      answer: isTe
        ? 'సోలార్ శీతల గది బుకింగ్, 70% WHR తక్షణ రుణం మరియు PM-KUSUM సోలార్ పంప్ అంచనా కోసం కింది సాధనాలను తెరవండి.'
        : 'Unlock 70% Warehouse Receipt (WHR) credit against stored produce, book Solar Micro-Cold crates, or estimate PM-KUSUM 60% solar subsidies.',
      actions: [
        { label: '70% WHR & Solar Cold (Mobile)', labelTe: '70% WHR & కోల్డ్ యాప్', href: '/app', appPersona: 'farmer', appTab: 'finance' },
        { label: 'PM-KUSUM Solar & Utilities', labelTe: 'PM-KUSUM సోలార్', href: '/#platform', workspaceTab: 'rural-utils' },
      ],
    };
  }

  if (/(game|glut|nash|stackelberg|investor|deck|tam|quantum|qubo|valuation|pitch)/.test(q)) {
    return {
      answer: isTe
        ? 'ఇన్వెస్టర్ డేటా రూమ్ మరియు యాంటీ-గ్లట్ గేమ్ థియరీ సిమ్యులేటర్‌లో 600 ఎకరాల క్లస్టర్ ఆప్టిమైజేషన్, IBM Quantum QUBO మరియు యూనిట్ ఎకనామిక్స్ చూడండి.'
        : 'Explore the Institutional Investor Data Room and interactive Anti-Glut Game Theory Simulator (including IBM Heron r2 QUBO benchmarks and 4-year cluster ARR model).',
      actions: [
        { label: 'Anti-Glut Game Theory Sim', labelTe: 'గేమ్ థియరీ సిమ్యులేటర్', href: '/investors#game-theory' },
        { label: 'Investor Data Room', labelTe: 'ఇన్వెస్టర్ డేటా రూమ్', href: '/investors' },
      ],
    };
  }

  if (/(mcp|agent|tool|claude|cursor|open.?source|github|agribench)/.test(q)) {
    return {
      answer: isTe
        ? '70 అగ్రి-టూల్స్ మరియు 15/15 AgriBench కలిగి ఉన్న RICE MCP స్టూడియోలో నేరుగా JSON-RPC టూల్స్ పరీక్షించవచ్చు.'
        : 'Inspect and run all 70 agricultural tools (`uvx rice-mcp`, 30 Free + 40 Pro incl. 6 Multi-Physics & Bio Simulators, 15/15 AgriBench) live inside RICE MCP Studio.',
      actions: [
        { label: 'Open RICE MCP Studio (70)', labelTe: 'MCP స్టూడియో తెరవండి', href: '/mcp' },
        { label: 'Physics & Monte Carlo Sims', labelTe: 'ఫిజిక్స్ & మాంటె కార్లో', href: '/#platform', workspaceTab: 'physics-sims' },
        { label: 'AP Living Labs (22 Data Lake Routes)', labelTe: 'AP లివింగ్ ల్యాబ్స్', href: '/#platform', workspaceTab: 'ap-living-labs' },
      ],
    };
  }

  if (/(twin|3d|simulat|flood|drought|heatwave|reality|cold.?room|hydraulics|monte carlo)/.test(q)) {
    return {
      answer: isTe
        ? 'మొబైల్ యాప్ లోపల లైవ్ Sim Lab మరియు 6 మల్టీ-ఫిజిక్స్ & RL సిమ్యులేటర్లను తెరుస్తున్నాను.'
        : 'Open interactive simulations inside the Mobile Pocket SuperApp (`Sim Lab`), Homepage `#platform` Simulators (6), or the full 6-Reality Farm Digital Twin + OpenEnv RL Arena.',
      actions: [
        { label: 'Pocket Sim Lab (Mobile App)', labelTe: 'మొబైల్ సిమ్ ల్యాబ్', href: '/app', appPersona: 'farmer', appTab: 'sim' },
        { label: 'Platform 6-Simulators Lab', labelTe: 'ప్లాట్‌ఫామ్ సిమ్యులేటర్లు', href: '/#platform', workspaceTab: 'physics-sims' },
        { label: 'Launch 6-Reality Digital Twin', labelTe: 'డిజిటల్ ట్విన్ తెరవండి', href: '/digital-twin' },
      ],
    };
  }

  return {
    answer: isTe
      ? 'నమస్కారం! RICE ప్లాట్‌ఫామ్‌లో మొబైల్ సూపర్-యాప్ (రైతు / FPO / B2B), పంట వ్యాధి AI, మండి ధరలు, డిజిటల్ ట్విన్ లేదా ఇన్వెస్టర్ రూమ్‌కు నేరుగా వెళ్ళడానికి కింది ఎంపికలను ఉపయోగించండి.'
      : 'I can guide you anywhere across RICE — the Farmer/FPO/B2B Mobile SuperApp, 25-workspace Farming OS, 6-Reality Digital Twin, 57-Tool MCP Studio, or Investor Game-Theory Room.',
    actions: [
      { label: 'Farmer & B2B Mobile App', labelTe: 'మొబైల్ సూపర్-యాప్', href: '/app', appPersona: 'farmer', appTab: 'home' },
      { label: '25-Workspace Decision Desk', labelTe: 'డెసిషన్ డెస్క్', href: '/#platform', workspaceTab: 'decision' },
      { label: 'Anti-Glut & Investor Room', labelTe: 'గేమ్ థియరీ & ఇన్వెస్టర్లు', href: '/investors#game-theory' },
    ],
  };
}

export async function POST(req: NextRequest) {
  const t0 = Date.now();
  try {
    const body = (await req.json().catch(() => ({}))) as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      lang?: AppLang;
      currentPath?: string;
      plot?: { hubName?: string; state?: string; crop?: string; acres?: number; modalPricePerQ?: number };
    };

    const userMessage = String(body.message || '').trim().slice(0, 600);
    const lang: AppLang = isAppLang(body.lang) ? body.lang : 'en';
    if (!userMessage) {
      return NextResponse.json({ error: 'Please enter a question or navigation goal.' }, { status: 400 });
    }

    const groqKey = getEnvKey('GROQ_API_KEY');
    const contextNote = `Current Route: ${body.currentPath || '/'} | Language: ${lang} | Plot: ${body.plot?.hubName || 'Palamaner, AP'} (${body.plot?.crop || 'Tomato'}, ${body.plot?.acres ?? 2.4} ac, ₹${body.plot?.modalPricePerQ ?? 3120}/q).`;

    if (groqKey) {
      const recentHistory = Array.isArray(body.history)
        ? body.history
            .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content.slice(0, 400) }))
        : [];

      const systemPrompt = `You are **RICE Navigator AI**, an ultra-fast assistant built into the RICE Bharat Agritech & B2B platform.
Your job: Help farmers, FPO leaders, B2B buyers, developers, and investors understand features AND navigate directly to the right screen or tool in 1 click.

${PLATFORM_MAP_SUMMARY}

INSTRUCTIONS:
1. Reply ONLY with valid JSON matching:
{
  "answer": "Concise 2-3 sentence helpful response (${LANG_META[lang].englishName} / ${LANG_META[lang].nativeLabel}: ${getAiLanguageInstruction(lang)}) explaining where to go and what they can do there.",
  "actions": [
    {
      "label": "Short Button Label (max 34 chars)",
      "href": "/app or / or /investors or /investors#game-theory or /digital-twin or /mcp or /#platform",
      "workspaceTab": "optional tab id when href is /#platform",
      "appPersona": "optional 'farmer' | 'fpo' | 'b2b' when href is /app",
      "appTab": "optional tab inside that appPersona",
      "hubId": "optional hubId if user named a city/state like guntur, nashik, ludhiana, jorhat"
    }
  ]
}
2. Include 1 to 3 high-precision actions in "actions". Never invent routes or tab IDs outside the Navigation Map above.`;

      for (const model of GROQ_NAV_MODELS) {
        try {
          const isReasoning = model.startsWith('openai/gpt-oss');
          const payload: Record<string, unknown> = {
            model,
            temperature: 0.2,
            max_tokens: 550,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              ...recentHistory,
              { role: 'user', content: `${contextNote}\nUser ask: ${userMessage}` },
            ],
          };
          if (isReasoning) {
            payload.reasoning_effort = 'low';
          }

          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${groqKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(10000),
          });

          if (res.ok) {
            const data = await res.json();
            const raw = data?.choices?.[0]?.message?.content?.trim();
            if (raw) {
              const jsonMatch = raw.match(/\{[\s\S]*\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]) as { answer?: string; actions?: NavAction[] };
                if (parsed?.answer) {
                  const cleanActions = Array.isArray(parsed.actions)
                    ? parsed.actions
                        .filter((a) => a && typeof a.label === 'string' && a.label.trim().length > 0)
                        .slice(0, 3)
                    : [];
                  const fb = buildDeterministicFallback(userMessage, lang);
                  return NextResponse.json({
                    status: 'live-groq',
                    provider: 'Groq Cloud LPU',
                    modelUsed: data?.model || model,
                    latencyMs: Date.now() - t0,
                    answer: parsed.answer.trim(),
                    actions: cleanActions.length > 0 ? cleanActions : fb.actions,
                  });
                }
              }
            }
          }
        } catch {
          // try next Groq model in list
        }
      }
    }

    const fb = buildDeterministicFallback(userMessage, lang);
    return NextResponse.json({
      status: 'deterministic-fallback',
      provider: 'RICE Platform Router',
      modelUsed: 'intent-router-v1',
      latencyMs: Date.now() - t0,
      answer: fb.answer,
      actions: fb.actions,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Navigator error' },
      { status: 500 }
    );
  }
}
