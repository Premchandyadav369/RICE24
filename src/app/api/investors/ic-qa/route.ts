import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

interface IcQuestionInput {
  question?: string;
  ticketCr?: number;
  preMoneyCr?: number;
  targetClusters?: number;
}

function deterministicIcAnswer(q: string): { topic: string; verdict: string; evidence: string } {
  const lower = q.toLowerCase();
  if (/cheat|defect|121|obey|incentive|enforce/.test(lower)) {
    return {
      topic: 'Nash Incentive Compatibility ("No Police, Only VIP Perks")',
      verdict: '"We don\'t tell farmers what is banned—we make sticking to the RICE mix the highest guaranteed paycheck."',
      evidence:
        'Only quota-aligned acres unlock (1) 20% discounted bulk inputs on BNPL, (2) priority solar micro-cold crates + Day-1 70% e-NWR credit, and (3) pre-sowing ONDC / processor floor contracts. Going rogue forfeits all three and puts the grower back in risky spot-mandi gambling.',
    };
  }
  if (/neighbor|non-rice|next village|flood|external/.test(lower)) {
    return {
      topic: 'External Mandi Flood Defense (Timing + Cold + Out-of-State Routing)',
      verdict: '"We can\'t control the next district\'s planting—so we control WHEN and WHERE our cluster sells."',
      evidence:
        'RICE staggers nursery transplant dates across W0/W+2/W+4 weeks, holds excess perishables inside 10 km solar cold rooms for 14–45 days with 70% Day-1 WHR cash (so farmers never panic-dump), and uses OSRM net-after-freight routing to move loads to deficit metros or paste processors.',
    };
  }
  if (/same crop|glut|cobweb|crash|oversupply|nash|equilibrium/.test(lower)) {
    return {
      topic: 'Google Maps for Farming (Anti-Cobweb Market Clearing)',
      verdict: '"Naive Agri-AI sends 500 farmers down the same road into a traffic jam; RICE routes Farmer #121 onto an open, buyer-backed crop."',
      evidence:
        'Pure advisory apps create Cobweb price crashes by pushing every grower into the #1 margin crop. RICE tracks committed cluster acreage inside recommend_crop, staggers harvests across 3 weeks (1.72x absorption), and couples cold storage + 30–50% B2B floors—lifting cluster net profit +198.5% vs naive herding.',
    };
  }
  if (/capex|cold|hardware|asset|heavy|solar/.test(lower)) {
    return {
      topic: 'Asset-Light Cold & Solar Ownership Structure',
      verdict: 'Zero equity balance-sheet capex trap: SPV / PM-KUSUM / Community Trusts own physical hardware.',
      evidence:
        'RICE co-deploys micro-cold and agrivoltaic hardware through Community Development Trusts, FPOs, and 60% government PM-KUSUM / AIF subsidies. RICE owns software, MCP AI orchestration, WHR underwriting rails, and escrow take-rates—sustaining >72% blended gross margins.',
    };
  }
  if (/side.?sell|disintermediat|bypass|cash|loyalt/.test(lower)) {
    return {
      topic: 'Anti-Disintermediation (Credit Liens + Non-Credit Patronage)',
      verdict: 'Credit liens bind borrowers; 1.5% escrowed patronage match + 65% spot-spike collar bind debt-free growers too.',
      evidence:
        'Borrowers get 20% discounted inputs and Day-1 70% collateral advances cleared via T+0 B2B UPI split escrow. Debt-free growers stay locked in via a 1.5% seasonal patronage holdback (matched 2x at >=75% delivery), 65% spot-upside sharing, and priority FPO drone/reefer slots.',
    };
  }
  if (/perishable|tomato|mango|wdra|cargo|reject|subsidy|kusum|lag/.test(lower)) {
    return {
      topic: 'Statutory e-NWR Split, Cargo-Rejection Seal & AIF Subsidy Bridge',
      verdict: 'Zero WDRA legal mismatch, origin IoT transit lock, and NABARD AIF bridge prevent reimbursement stalls.',
      evidence:
        'Fresh perishables (7–21d) run on Buyer-PO / TReDS Cold-Crate Bridge Advances (never mislabeled as 9-month WDRA grain e-NWR). Origin-locked 12.5°C±1.8°C cold seals + Brix QC block destination rejection haircuts, while NABARD AIF 3%-subvented loans bridge PM-KUSUM subsidy lags.',
    };
  }
  if (/credit|npa|default|nbfc|license|rbi/.test(lower)) {
    return {
      topic: 'NBFC / NPA & Balance-Sheet Contagion Guard',
      verdict: 'Originator & data-underwriter at Seed—partner NBFCs & KCC banks hold balance-sheet risk.',
      evidence:
        'Loans are collateralized by physical micro-cold e-NWR crates inside monitored hubs plus Sentinel-2/AgriStack telemetry. Partner NBFCs fund principal; RICE earns risk-free origination & servicing bps (1.5%).',
    };
  }
  if (/dehaat|ninjacart|itc|compet|copy|moat/.test(lower)) {
    return {
      topic: 'Competitive Defense vs Legacy Aggregators',
      verdict: 'Legacy platforms monetize thin 1–2% distribution margins; RICE stacks Energy + Cold + Fintech at 3.6% net capture.',
      evidence:
        'Horizontal aggregators absorb heavy cold-truck logistics losses. RICE keeps spoilage inside 10 km solar cold rooms (22% -> 4%), layers Agrivoltaic water/power savings, and embeds 4 revenue streams per pooled acre without alienating land titles.',
    };
  }
  return {
    topic: 'Seed-to-Series-A Execution & Cohort Economics',
    verdict: 'Software + AI rails are TRL-8 verified today; capital deploys strictly into 5 -> 18 profitable FPO clusters.',
    evidence:
      '68 deterministic MCP tools (30 Free Community + 38 Pro incl. 4 Multi-Physics Simulators), 15/15 AgriBench, IoT VPD/VRA, EUDR Polygon Gate, Parametric Index Claims, SVG/Vega-Lite Visual Plotters, offline PWA sync, KML/Indic-OCR Soil Health Card upload, and customer ops rails are production-live today. Each 600-acre cluster (280 farms) targets ₹10.1 Cr facilitated GMV and ~₹51L annual RICE take-rate revenue with <6 mo CAC payback.',
  };
}

function computeValuationReturns(ticketCr: number, preMoneyCr: number, targetClusters: number) {
  const safeTicket = Math.min(25, Math.max(0.5, ticketCr));
  const safePre = Math.min(120, Math.max(15, preMoneyCr));
  const postMoneyCr = safePre + safeTicket;
  const ownershipPct = Number(((safeTicket / postMoneyCr) * 100).toFixed(2));

  // Cluster run-rate ~ Rs 50.8L/yr per 600-ac cluster (3.6% of Rs 10.08 Cr GMV + energy/carbon)
  const netArrAt18ClustersCr = Number(((18 * 50.8) / 100).toFixed(2)); // ~9.14 Cr ARR
  const netArrAtTargetCr = Number(((targetClusters * 50.8) / 100).toFixed(2));

  // Valuation at 8x Embedded Fintech/SaaS Net Revenue Multiple (vs 1.2x logistics GMV)
  const seriesAValCr = Math.round(netArrAt18ClustersCr * 9);
  const scaleExitValCr = Math.round(netArrAtTargetCr * 10);
  // Assuming ~32% cumulative dilution across Series A + B
  const dilutedOwnershipPct = Number((ownershipPct * 0.68).toFixed(2));
  const impliedReturnMultiple = Number((((scaleExitValCr * dilutedOwnershipPct) / 100) / safeTicket).toFixed(1));

  return {
    ticketCr: safeTicket,
    preMoneyCr: safePre,
    postMoneyCr,
    ownershipPct,
    dilutedOwnershipPct,
    netArrAt18ClustersCr,
    seriesAValCr,
    netArrAtTargetCr,
    scaleExitValCr,
    impliedReturnMultiple,
  };
}

export async function GET() {
  return NextResponse.json({
    engine: 'rice-ic-committee-v1',
    sampleReturns: computeValuationReturns(5, 35, 100),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as IcQuestionInput;
    const question = String(body.question || '').trim() || 'How does RICE prevent farmer/buyer disintermediation?';
    const returns = computeValuationReturns(
      Number(body.ticketCr ?? 5),
      Number(body.preMoneyCr ?? 35),
      Number(body.targetClusters ?? 100)
    );

    const det = deterministicIcAnswer(question);
    let aiElaboration = det.evidence;
    let modelUsed = 'deterministic-ic-playbook';

    const groqKey = getEnvKey('GROQ_API_KEY');
    if (groqKey) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${groqKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            temperature: 0.2,
            max_tokens: 240,
            messages: [
              {
                role: 'user',
                content: `You are answering a skeptical Seed/Series-A Venture Investment Committee partner evaluating RICE Bharat (Indian Agri-OS: 68 MCP tools, 15/15 AgriBench, IoT VPD/VRA, EUDR Polygon Gate, Cold Thermal & Drip Hydraulics & Carbon/Mandi Monte Carlo Simulators, SVG/Vega-Lite Plotters, 600-acre pooled blocks preserving title, PM-KUSUM agrivoltaics via NABARD AIF bridge, 10 km solar cold rooms, dual credit tracks [WDRA e-NWR for grains vs Cold-Crate PO bridge for perishables], 3.6% net fintech+energy take-rate). Question: "${question}". Anchor concisely in 2 crisp honest sentences—distinguish software/infra readiness today from post-funding cluster rollout metrics.`,
              },
            ],
          }),
          signal: AbortSignal.timeout(5000),
        });
        if (res.ok) {
          const j = await res.json();
          const txt = j?.choices?.[0]?.message?.content?.trim();
          if (txt) {
            aiElaboration = txt;
            modelUsed = 'groq-ic-partner-grounded';
          }
        }
      } catch {
        // Fallback to deterministic IC playbook
      }
    }

    return NextResponse.json({
      question,
      topic: det.topic,
      verdict: det.verdict,
      answer: aiElaboration,
      modelUsed,
      returns,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to evaluate IC partner query' }, { status: 400 });
  }
}
