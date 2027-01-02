'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Minus, ArrowRight, ShieldCheck, Layers } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type CompetitorKey = 'advisory' | 'inputs' | 'aggregators' | 'enterprise' | 'iot_vra' | 'whr_credit' | 'global_saas';

interface JourneyColumn {
  stage: string;
  stageTe: string;
  advisory: 'partial' | 'no' | 'yes';
  inputs: 'partial' | 'no' | 'yes';
  aggregators: 'partial' | 'no' | 'yes';
  rice: 'yes';
}

const JOURNEY_ROWS: JourneyColumn[] = [
  {
    stage: 'Live ET₀ Irrigation, SoilGrids & Spray Drift Windows',
    stageTe: 'లైవ్ ET₀ నీటిపారుదల, SoilGrids & స్ప్రే విండో',
    advisory: 'partial',
    inputs: 'no',
    aggregators: 'no',
    rice: 'yes',
  },
  {
    stage: 'Bio-First Input Cost Cutting (Zero Chemical Upsell Bias)',
    stageTe: 'బయో-ఇన్‌పుట్ ఖర్చు తగ్గింపు (అనవసర పురుగుమందుల అమ్మకం లేదు)',
    advisory: 'partial',
    inputs: 'no',
    aggregators: 'no',
    rice: 'yes',
  },
  {
    stage: '10 km Micro Cold-Room Pre-Cooling & 70% WHR Credit Logic',
    stageTe: '10 కి.మీ. శీతల నిల్వ & 70% WHR రుణ సామర్థ్యం',
    advisory: 'no',
    inputs: 'no',
    aggregators: 'partial',
    rice: 'yes',
  },
  {
    stage: 'All-Crop India AGMARKNET + CACP MSP + Freight Deduction',
    stageTe: 'ఆల్-ఇండియా AGMARKNET + MSP + రవాణా తగ్గింపు నికర ధర',
    advisory: 'no',
    inputs: 'no',
    aggregators: 'no',
    rice: 'yes',
  },
  {
    stage: 'IoT Tetens VPD Blight Warning, 3-Zone VRA & Parametric Payouts',
    stageTe: 'IoT VPD తెగులు హెచ్చరిక, 3-జోన్ VRA & పారామెట్రిక్ బీమా',
    advisory: 'no',
    inputs: 'no',
    aggregators: 'no',
    rice: 'yes',
  },
  {
    stage: 'EU Deforestation (EUDR) Polygon DDS + AgriStack UFSI + ONDC AGR10',
    stageTe: 'EUDR ఎగుమతి పాలిగాన్ + AgriStack UFSI + ONDC AGR10',
    advisory: 'no',
    inputs: 'no',
    aggregators: 'partial',
    rice: 'yes',
  },
  {
    stage: 'Bilingual EN + తెలుగు Unified Plot-to-Payout Twin',
    stageTe: 'ఇంగ్లీష్ + తెలుగు ఏకీకృత ఫార్మ్ OS & డిజిటల్ ట్విన్',
    advisory: 'partial',
    inputs: 'partial',
    aggregators: 'no',
    rice: 'yes',
  },
];

const BATTLE_CARDS: Record<
  CompetitorKey,
  {
    labelEn: string;
    labelTe: string;
    category: string;
    whereTheyStopEn: string;
    whereTheyStopTe: string;
    riceWedgeEn: string;
    riceWedgeTe: string;
    proofRoute: string;
    proofLabel: string;
  }
> = {
  advisory: {
    labelEn: 'vs. Advisory Apps',
    labelTe: 'అడ్వైజరీ యాప్‌లతో పోలిస్తే',
    category: 'Crop calendars & chat tips (e.g., BharatAgri, Plantix)',
    whereTheyStopEn:
      'Advisory stops at the farmgate. Helping a farmer harvest 15% more tomatoes into a crashing ₹6/kg spot market without cooling or storage still ends in distress loss.',
    whereTheyStopTe:
      'సలహాలు పొలం గట్టు వద్దే ఆగిపోతాయి. శీతల నిల్వ లేదా మంచి మండి రూటింగ్ లేకుండా దిగుబడి పెరిగినా తక్కువ ధరకు అమ్మాల్సి వస్తుంది.',
    riceWedgeEn:
      'RICE connects field prescriptions straight to harvest timing, 7–14 day cold-room holding, WHR working capital, and pan-India net-after-freight routing.',
    riceWedgeTe:
      'RICE పంట సలహాలను శీతల నిల్వ, WHR రుణం మరియు దేశవ్యాప్త నికర మండి ధరలతో నేరుగా అనుసంధానిస్తుంది.',
    proofRoute: '/#marketplace',
    proofLabel: 'Inspect Live All-Crop Mandi Engine',
  },
  inputs: {
    labelEn: 'vs. Input E-Commerce',
    labelTe: 'ఇన్‌పుట్ యాప్‌లతో పోలిస్తే',
    category: 'Online agrochemical catalogs (e.g., AgroStar, BigHaat)',
    whereTheyStopEn:
      'Retail catalogs earn margin by increasing fertilizer & pesticide basket size—creating a structural incentive against reducing smallholder chemical dependency.',
    whereTheyStopTe:
      'ఇన్‌పుట్ యాప్‌లు ఎక్కువ పురుగుమందులు అమ్మితేనే లాభపడతాయి—రైతు ఖర్చు తగ్గించడం వాటి లక్ష్యం కాదు.',
    riceWedgeEn:
      'RICE cuts chemical waste first via SoilGrids + biological IPM protocols, aligning revenue with graded output value, cold-storage turnover, and B2B provenance.',
    riceWedgeTe:
      'RICE ముందుగా మట్టి పరీక్ష & సేంద్రియ IPM తో ఖర్చును తగ్గిస్తుంది; రైతు పంట విక్రయ లాభంతో మాత్రమే మా వృద్ధి ముడిపడి ఉంటుంది.',
    proofRoute: '/#platform',
    proofLabel: 'Open Agronomy & Input Plotter',
  },
  aggregators: {
    labelEn: 'vs. B2B Aggregators',
    labelTe: 'B2B కొనుగోలుదారులతో పోలిస్తే',
    category: 'Direct farmgate vegetable buyers (e.g., Ninjacart, WayCool)',
    whereTheyStopEn:
      'Buyers offer a single opaque collection-center rate with zero visibility into pan-India APMC spreads, MSP benchmarks, or pre-harvest water/input optimization.',
    whereTheyStopTe:
      'కొనుగోలుదారులు ఒకే ధరను చెబుతారు—ఇతర రాష్ట్రాల్లో ఉన్న మెరుగైన APMC ధరలు లేదా MSP వివరాలు రైతుకు కనిపించవు.',
    riceWedgeEn:
      'RICE surfaces every live AGMARKNET market alongside B2B buyer bids, calculates haulage per quintal via OSRM/Google Routes, and protects smallholder price leverage.',
    riceWedgeTe:
      'RICE దేశంలోని అన్ని APMC ధరలను రవాణా ఖర్చుతో సహా చూపిస్తుంది—రైతుకు పూర్తి బేరసారాల శక్తిని ఇస్తుంది.',
    proofRoute: '/digital-twin',
    proofLabel: 'Compare 6 Scenarios in Digital Twin',
  },
  enterprise: {
    labelEn: 'vs. Enterprise Sat SaaS',
    labelTe: 'ఎంటర్‌ప్రైజ్ SaaS తో పోలిస్తే',
    category: 'Corporate remote-sensing APIs (e.g., Cropin, SatSure)',
    whereTheyStopEn:
      'Built for Tier-1 banks and multinational food processors with enterprise annual contracts—too complex and disconnected from village cold-chain & Telugu operators.',
    whereTheyStopTe:
      'పెద్ద కార్పొరేట్ బ్యాంకులు మరియు సంస్థల కోసం మాత్రమే రూపొందించబడ్డాయి; గ్రామీణ FPOలకు మరియు తెలుగులో సాధారణ రైతులకు అందుబాటులో ఉండవు.',
    riceWedgeEn:
      'RICE puts NASA POWER, SoilGrids, Open-Meteo, and Groq AI into an instant bilingual FPO workspace that turns raw satellite coordinates into village action.',
    riceWedgeTe:
      'RICE ఉపగ్రహ మరియు వాతావరణ డేటాను సులభమైన తెలుగు & ఇంగ్లీష్ FPO వర్క్‌స్పేస్‌గా అందిస్తుంది.',
    proofRoute: '/#pilot',
    proofLabel: 'Start 50-Farm District Pilot',
  },
  iot_vra: {
    labelEn: 'vs. IoT & Precision VRA',
    labelTe: 'IoT & VRA యాప్‌లతో పోలిస్తే',
    category: 'Micro-climate sticks & precision mapping (e.g., Fasal, Climate FieldView)',
    whereTheyStopEn:
      'Hardware-only IoT nodes carry steep ₹18k–₹25k upfront capex friction and stop at irrigation/spray alerts with zero cold storage, seed QR, or T+0 escrow.',
    whereTheyStopTe:
      'కేవలం IoT హార్డ్‌వేర్ ఖర్చు ఎక్కువ; అది పంట అమ్మకం లేదా కోల్డ్ స్టోరేజ్ తో కలపబడదు.',
    riceWedgeEn:
      'RICE bundles Tetens VPD fungal clocks + 3-zone Variable-Rate NPK/drip prescriptions directly inside our 25-workspace OS & links straight to EUDR export & cold rooms.',
    riceWedgeTe:
      'RICE లోనే VPD, 3-జోన్ VRA మరియు EUDR ఎగుమతి సర్టిఫికెట్ ఉచితంగా లభిస్తాయి.',
    proofRoute: '/?tab=competitor-os#platform',
    proofLabel: 'Launch IoT VPD & 3-Zone VRA Suite',
  },
  whr_credit: {
    labelEn: 'vs. Grain WHR & Agri NBFCs',
    labelTe: 'WHR & అగ్రి NBFC లతో పోలిస్తే',
    category: 'Warehouse receipt finance & FPO NBFCs (e.g., Arya.ag, Samunnati)',
    whereTheyStopEn:
      'Dry-grain WHR lenders miss perishable horticulture (tomato, mango, chilli) and lack field-level agronomic & agrivoltaic telemetry to underwrite at <1.5% NPA.',
    whereTheyStopTe:
      'డ్రై-గ్రెయిన్ గిడ్డంగుల రుణాలు కూరగాయలు/పండ్లకు అందవు మరియు క్షేత్ర స్థాయి డేటా ఉండదు.',
    riceWedgeEn:
      'RICE co-locates 10 km solar micro-cold hubs with AgriStack UFSI + 70% e-NWR collateral and automated ONDC T+0 UPI split settlement.',
    riceWedgeTe:
      'RICE 10 కి.మీ. సోలార్ కోల్డ్ హబ్ + AgriStack + 70% WHR రుణాన్ని నేరుగా ONDC UPI తో కలుపుతుంది.',
    proofRoute: '/investors',
    proofLabel: 'Open 10-Competitor Absorption Matrix (/investors)',
  },
  global_saas: {
    labelEn: 'vs. Global Precision SaaS',
    labelTe: 'గ్లోబల్ అగ్రి-సాస్ (FieldView/John Deere)',
    category: 'Row-crop Western SaaS (Climate FieldView, John Deere Ops Center, Indigo Ag)',
    whereTheyStopEn:
      'Built for 500-acre mechanized US/EU farms with tractor CAN-bus telemetry—zero vernacular voice UI, zero 10 km village cold vaults, and no smallholder working-capital or anti-glut coordination.',
    whereTheyStopTe:
      'అమెరికా/యూరప్ పెద్ద పొలాల కోసం తయారైనవి—భారతీయ 2-ఎకరాల రైతులకు స్థానిక భాష, కోల్డ్ స్టోరేజ్ లేదా తక్షణ WHR రుణ వ్యవస్థ అందులో ఉండవు.',
    riceWedgeEn:
      'RICE combines world-grade OGC GeoJSON, Verra VM0042 carbon dMRV, and EU EUDR polygon compliance with Offline-First PWA, 5 Indian languages, Nash cluster routing, and T+0 UPI settlement.',
    riceWedgeTe:
      'RICE ప్రపంచ స్థాయి EUDR, OGC GeoJSON మరియు కార్బన్ dMRV ప్రమాణాలను 5 భారతీయ భాషలు, కోల్డ్ చైన్ మరియు T+0 UPI తో అందిస్తుంది.',
    proofRoute: '/mcp',
    proofLabel: 'Inspect Global Standards & 70 MCP Engines (/mcp)',
  },
};

function CellStatus({ state }: { state: 'yes' | 'partial' | 'no' }) {
  if (state === 'yes') {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F5132]">
        <Check className="h-3.5 w-3.5 shrink-0" />
        Included
      </span>
    );
  }
  if (state === 'partial') {
    return (
      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-amber-800">
        Siloed / Partial
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] text-slate-400">
      <Minus className="h-3.5 w-3.5 shrink-0" />
      Missing
    </span>
  );
}

export default function CompetitivePositioningSection() {
  const { lang } = useRiceOs();
  const isTe = lang === 'te';
  const [activeCard, setActiveCard] = useState<CompetitorKey>('advisory');
  const card = BATTLE_CARDS[activeCard];

  return (
    <section id="positioning" className="border-b border-slate-200 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F5132]">
              <Layers className="h-3.5 w-3.5" />
              <span>{isTe ? 'మార్కెట్ స్థానం & పోటీ వ్యత్యాసం' : 'Category Wedge & Competitive Matrix'}</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {isTe
                ? 'విడివిడి యాప్‌ల కంటే భిన్నంగా, పొలం నుండి UPI చెల్లింపు వరకు ఒకే వ్యవస్థ.'
                : 'Why RICE wins the empty column others leave fragmented.'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {isTe
                ? 'పంట సలహా, శీతల గది, WHR రుణం మరియు మండి రవాణా లెక్కలను వేరువేరు యాప్‌లలో కాకుండా ఒకే గొలుసుగా కలిపాము.'
                : 'Most AgriTech platforms stop after giving advice or selling an input bag. RICE owns the connected journey where agronomic savings lock into cold storage, credit, and higher mandi realization.'}
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[11px] text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F5132]" />
            <span>Grounded against live RICE architecture</span>
          </div>
        </div>

        {/* Empty-Column Journey Comparison Matrix */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5 font-semibold">Smallholder Journey Stage</th>
                  <th className="whitespace-nowrap px-4 py-3.5 font-medium">Advisory Apps</th>
                  <th className="whitespace-nowrap px-4 py-3.5 font-medium">Input E-Com</th>
                  <th className="whitespace-nowrap px-4 py-3.5 font-medium">B2B Aggregators</th>
                  <th className="whitespace-nowrap bg-emerald-50/70 px-5 py-3.5 font-semibold text-[#0F5132]">
                    RICE Bharat OS
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {JOURNEY_ROWS.map((row) => (
                  <tr key={row.stage} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {isTe ? row.stageTe : row.stage}
                    </td>
                    <td className="px-4 py-3.5">
                      <CellStatus state={row.advisory} />
                    </td>
                    <td className="px-4 py-3.5">
                      <CellStatus state={row.inputs} />
                    </td>
                    <td className="px-4 py-3.5">
                      <CellStatus state={row.aggregators} />
                    </td>
                    <td className="bg-emerald-50/35 px-5 py-3.5">
                      <CellStatus state={row.rice} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Competitive Battle Cards */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
              {isTe ? 'పోటీదారుల విశ్లేషణ కార్డులు' : 'Interactive Battle Cards'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(BATTLE_CARDS) as CompetitorKey[]).map((key) => {
                const item = BATTLE_CARDS[key];
                const selected = key === activeCard;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveCard(key)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-[#0F5132] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {isTe ? item.labelTe : item.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                Alternative Category · {card.category}
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                {isTe ? 'పాత విధానంలో ప్రధాన లోపం' : 'Where conventional models break'}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {isTe ? card.whereTheyStopTe : card.whereTheyStopEn}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F5132]">
                  RICE Bharat Structural Advantage
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  {isTe ? 'RICE OS ఇచ్చే నిజమైన పరిష్కారం' : 'How RICE closes the margin gap'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {isTe ? card.riceWedgeTe : card.riceWedgeEn}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-emerald-200/60">
                <Link
                  href={card.proofRoute}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0F5132] hover:underline"
                >
                  <span>{card.proofLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
