'use client';

import { useState, useMemo } from 'react';
import { BookOpen, ExternalLink, Compass, ShieldCheck, FlaskConical, Landmark } from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';

type RefCategory =
  | 'All'
  | 'Peer-Reviewed (PubMed)'
  | 'Universities & ICAR'
  | 'Satellite & Soil Science'
  | 'Market, MRL & Policy';

interface AgriReferenceItem {
  id: string;
  category: Exclude<RefCategory, 'All'>;
  institution: string;
  titleEn: string;
  titleTe: string;
  formulaOrSpec: string;
  summaryEn: string;
  summaryTe: string;
  url: string;
}

const AGRI_REFERENCES: AgriReferenceItem[] = [
  {
    id: 'pubmed-awd',
    category: 'Peer-Reviewed (PubMed)',
    institution: 'PubMed PMID: 39572721 & 37932575',
    titleEn: 'Alternate Wetting & Drying (AWD) Water Productivity & P-Solubilization',
    titleTe: 'వరిలో AWD నీటి ఆదా విధానం & భాస్వరం (P) సమతుల్యత',
    formulaOrSpec: 'AWD Paddy: ↑ Water Productivity | Pair with PSB due to ↓ P availability under AWD (PMID 37932575)',
    summaryEn:
      'Peer-reviewed trials confirm AWD boosts rice water productivity while highlighting reduced soil P mobility—validating RICE’s Soil NPK Lab pairing of AWD with Phosphate Solubilizing Bacteria (PSB).',
    summaryTe:
      'వరిలో ఆల్టర్నేట్ వెట్టింగ్ & డ్రైయింగ్ (AWD) నీటి సామర్థ్యాన్ని పెంచుతుందని మరియు PSB జీవ ఎరువుతో కలపడం అవసరమని శాస్త్రీయ పరిశోధనలు నిరూపిస్తున్నాయి.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39572721/',
  },
  {
    id: 'pubmed-fertigation',
    category: 'Peer-Reviewed (PubMed)',
    institution: 'PubMed PMID: 32564361 & 30500748',
    titleEn: 'Organic + Soluble Drip Fertigation Improves Tomato Yield & Cuts N Leaching',
    titleTe: 'డ్రిప్ ఫెర్టిగేషన్ (సేంద్రీయ + NPK) ద్వారా టమాటా దిగుబడి పెరుగుదల & నత్రజని ఆదా',
    formulaOrSpec: 'Soluble NPK + Organic Fertigation -> ↑ N-Use Efficiency & ↓ N Leaching (PMID 32564361 / 30500748)',
    summaryEn:
      'Demonstrates that blending soluble mineral fertilizers with organic extracts through drip irrigation raises Nitrogen Use Efficiency (NUE), boosts tomato fruit quality, and prevents groundwater nitrate leaching.',
    summaryTe:
      'డ్రిప్ ద్వారా సేంద్రీయ మరియు నీటిలో కరిగే ఎరువులను కలిపి ఇవ్వడం వల్ల నత్రజని వృథా తగ్గి టమాటా నాణ్యత మరియు దిగుబడి గణనీయంగా పెరుగుతాయి.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/32564361/',
  },
  {
    id: 'pubmed-biocontrol',
    category: 'Peer-Reviewed (PubMed)',
    institution: 'PubMed PMID: 40005513 & 41522496',
    titleEn: 'Trichoderma spp. Against Phytophthora & Rhizosphere Biofertilizers in Onion',
    titleTe: 'ఫైటోఫ్తోరాపై ట్రైకోడెర్మా నియంత్రణ & ఉల్లిగడ్డలో సూక్ష్మజీవ ఎరువుల ప్రభావం',
    formulaOrSpec: 'Trichoderma Biocontrol vs Phytophthora | Microbial Rhizosphere Allies (PMID 40005513 / 41522496)',
    summaryEn:
      'Grounds RICE’s Phytophthora Quick Wilt Trichoderma protocols for Kerala/Karnataka pepper and rhizobacteria/AMF biofertilizer recommendations for Nashik/Kurnool onion clusters.',
    summaryTe:
      'మిరియాలలో క్విక్ విల్ట్ నియంత్రణకు ట్రైకోడెర్మా మరియు ఉల్లి సాగులో జీవ ఎరువుల ప్రాముఖ్యతను ఈ పరిశోధనలు నిర్ధారిస్తున్నాయి.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40005513/',
  },
  {
    id: 'angrau',
    category: 'Universities & ICAR',
    institution: 'ANGRAU (Lam Farm, Guntur & Chittoor)',
    titleEn: 'Andhra Pradesh Vyavasaya Panchangam & Package of Practices',
    titleTe: 'ఆంధ్రప్రదేశ్ వ్యవసాయ పంచాంగం & శాస్త్రీయ సాగు పద్ధతులు',
    formulaOrSpec: 'Kharif/Rabi Spacing, IPM Thresholds & Lam Chilli/Tomato Protocols',
    summaryEn:
      'Calibrates RICE’s South AP/Rayalaseema fertilizer splits, bacterial wilt Trichoderma drenches, and mango/tomato intercropping geometry.',
    summaryTe:
      'రాయలసీమ మరియు కోస్తా ఆంధ్ర జిల్లాల టమాటా, మిర్చి, మామిడి పంటల ఎరువుల మోతాదు మరియు సస్యరక్షణ సూచనలకు ఆధారం.',
    url: 'https://angrau.ac.in',
  },
  {
    id: 'tnau-pjtsau',
    category: 'Universities & ICAR',
    institution: 'TNAU Agritech Portal & PJTSAU Hyderabad',
    titleEn: 'TNAU Crop Protection, Rice AWD & Fertigation Schedules',
    titleTe: 'TNAU & PJTSAU పంట రక్షణ, వరి నీటి యాజమాన్యం & ఫెర్టిగేషన్',
    formulaOrSpec: '19:19:19 / 13:0:45 WSF Venturi Splits + Green/Yellow/Blue Triangle IPM',
    summaryEn:
      'Powers RICE’s drip fertigation tank ratios, Cauvery/Godavari delta paddy Blast & BPH early-warning thresholds, and Panchagavya protocols.',
    summaryTe:
      'డ్రిప్ ఫెర్టిగేషన్ మోతాదులు, వరిలో అగ్గితెగులు/సుడిదోమ ముందస్తు హెచ్చరికలు మరియు సేంద్రీయ పంచగవ్య విధానాలకు ప్రమాణం.',
    url: 'https://agritech.tnau.ac.in',
  },
  {
    id: 'fao56',
    category: 'Satellite & Soil Science',
    institution: 'FAO-56 Penman-Monteith & NASA POWER',
    titleEn: 'Reference Evapotranspiration (ET₀) & Crop Water Demand',
    titleTe: 'FAO-56 బాష్పీభవన (ET₀) & పంట నీటి అవసర గణన',
    formulaOrSpec: 'ETc = Kc × ET₀  |  Net Drip (L/ac) = ((ETc − Reff) × 4046.86) / Eff',
    summaryEn:
      'Converts daily solar radiation, wind, VPD, and effective 5-day rainfall from Open-Meteo & NASA POWER into exact borewell pump minutes.',
    summaryTe:
      'రోజువారీ ఎండ, గాలి వేగం మరియు వర్షపాతం ఆధారంగా ఒక ఎకరాకు ఎన్ని లీటర్ల డ్రిప్ నీరు అవసరమో ఖచ్చితంగా లెక్కిస్తుంది.',
    url: 'https://power.larc.nasa.gov',
  },
  {
    id: 'isric-icar',
    category: 'Satellite & Soil Science',
    institution: 'ISRIC SoilGrids v2.0 & ICAR-NBSS&LUP',
    titleEn: '250m Digital Soil Map (pH, Clay/Sand, SOC) & Soil Health Card',
    titleTe: 'డిజిటల్ మట్టి పరీక్ష (pH, సేంద్రీయ కర్బనం) & భూసార కార్డు',
    formulaOrSpec: 'pH in H₂O, Organic Carbon (g/kg), Clay/Silt/Sand % (0–5 cm horizon)',
    summaryEn:
      'Auto-detects acidic/alkaline micronutrient lockouts (pH < 5.8 Lime vs pH > 7.6 Gypsum) and pairs synthetic Urea/DAP/MOP with bio-fertilizers.',
    summaryTe:
      'నేల pH, సేంద్రీయ కర్బన స్థాయిని బట్టి సున్నం/జిప్సం మరియు NPK + జీవ ఎరువుల ఖచ్చితమైన మోతాదును అందిస్తుంది.',
    url: 'https://soilgrids.org',
  },
  {
    id: 'cibrc-npop',
    category: 'Market, MRL & Policy',
    institution: 'CIB&RC (PPQS) & APEDA NPOP Organic',
    titleEn: 'Approved Pesticide Labels, PHI Windows & TraceNet Exports',
    titleTe: 'CIBRC ఆమోదిత పురుగుమందులు, PHI గడువు & APEDA సేంద్రీయ ప్రమాణాలు',
    formulaOrSpec: 'PHI (Days) + Toxicity Label + Zero-Residue Tank-Mix Rules',
    summaryEn:
      'Governs our Region-Wise Pesticides & Organic Directory so smallholders meet e-NAM FAQ, Reliance/BigBasket, and EU/Gulf MRL residue ceilings.',
    summaryTe:
      'పంట కోతకు ముందు సురక్షిత విరామ దినాలు (PHI) మరియు ఎగుమతి నాణ్యత MRL ప్రమాణాలను పాటించడానికి తోడ్పడుతుంది.',
    url: 'https://ppqs.gov.in',
  },
  {
    id: 'enam-pmfby-wdra',
    category: 'Market, MRL & Policy',
    institution: 'e-NAM, CACP MSP, PMFBY & WDRA e-NWR',
    titleEn: 'Mandi Realization, Weather Crop Insurance & 70% WHR Credit',
    titleTe: 'e-NAM మండి ధరలు, PMFBY పంట బీమా & 70% గోదాము రుణ సదుపాయం',
    formulaOrSpec: 'Net Mandi ₹/q = Modal − OSRM Haulage − 2% Fee | WHR Loan = 70% Valuation',
    summaryEn:
      'Drives OSRM transport-adjusted mandi comparison, state + central scheme eligibility (Annadata Sukhibhava, Rythu Bharosa, PM-KISAN), and micro-cold WHR pledges.',
    summaryTe:
      'రవాణా ఖర్చులు పోను నికర మండి ఆదాయం, రాష్ట్ర/కేంద్ర పథకాలు మరియు శీతల గోదాము రసీదుపై 70% రుణాన్ని లెక్కిస్తుంది.',
    url: 'https://enam.gov.in',
  },
];

export default function AgriReferencesSuite() {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';
  const [catFilter, setCatFilter] = useState<RefCategory>('All');

  const filtered = useMemo(
    () => (catFilter === 'All' ? AGRI_REFERENCES : AGRI_REFERENCES.filter((r) => r.category === catFilter)),
    [catFilter]
  );

  return (
    <div key={lang} className="rice-lang-fade bg-[#FAF8F2]/60 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-amber-200/70 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-[#0A3B1E] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <BookOpen className="h-3 w-3" />
              {isTe ? 'వ్యవసాయ శాస్త్ర సూచనలు · ICAR & FAO' : 'Scientific & Institutional Citations'}
            </span>
            <span className="font-mono text-[11px] text-slate-600">
              {activePlot.hubName} · {activePlot.crop}
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            {isTe
              ? 'భారతీయ వ్యవసాయ విశ్వవిద్యాలయ ప్రమాణాలు, ఉపగ్రహ గణనలు & మార్కెట్ చట్టాలు'
              : 'Indian Agricultural University References, Physical Equations & Regulatory Standards'}
          </h3>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-lg border border-amber-200/80 bg-white p-1">
          {(
            [
              'All',
              'Peer-Reviewed (PubMed)',
              'Universities & ICAR',
              'Satellite & Soil Science',
              'Market, MRL & Policy',
            ] as RefCategory[]
          ).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  catFilter === cat
                    ? 'bg-[#0A3B1E] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-amber-50 hover:text-slate-950'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {filtered.map((item) => {
          const Icon =
            item.category === 'Universities & ICAR'
              ? FlaskConical
              : item.category === 'Satellite & Soil Science'
                ? Compass
                : Landmark;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-amber-200/80 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                    <Icon className="h-3 w-3 text-emerald-700" />
                    {item.institution}
                  </span>
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600" />
                </div>

                <h4 className="mt-2.5 text-sm font-semibold text-slate-950">
                  {isTe ? item.titleTe : item.titleEn}
                </h4>

                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-[11px] text-slate-800">
                  {item.formulaOrSpec}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {isTe ? item.summaryTe : item.summaryEn}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {item.category}
                </span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A3B1E] hover:underline"
                >
                  <span>{isTe ? 'అధికారిక పోర్టల్' : 'Official Reference'}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
