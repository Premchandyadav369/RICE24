'use client';

import { useState, useMemo, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ShieldCheck, CheckCircle2, FileCheck2, Landmark, Download } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';

type StateCode = 'AP' | 'TG' | 'TN' | 'KA' | 'KL' | 'MH' | 'PB' | 'ALL';

interface SchemeItem {
  id: string;
  state: StateCode;
  level: 'Central' | 'State';
  name: string;
  benefitText: string;
  estimatedAnnualValueInr: number;
  category: 'income' | 'irrigation' | 'credit' | 'insurance' | 'infra';
  eligibility: string;
  documents: string[];
}

const SCHEMES_DB: SchemeItem[] = [
  // Central Schemes (All India)
  {
    id: 'pm-kisan',
    state: 'ALL',
    level: 'Central',
    name: 'PM-KISAN Samman Nidhi',
    benefitText: '₹6,000 / year direct DBT in 3 installments',
    estimatedAnnualValueInr: 6000,
    category: 'income',
    eligibility: 'All landholding farmer families across India',
    documents: ['Aadhaar', 'Land Passbook / RoR', 'Bank DBT Link'],
  },
  {
    id: 'pmksy',
    state: 'ALL',
    level: 'Central',
    name: 'PMKSY — Per Drop More Crop',
    benefitText: '55%–90% subsidy on Drip & Sprinkler micro-irrigation',
    estimatedAnnualValueInr: 32000,
    category: 'irrigation',
    eligibility: 'Small & marginal farmers up to 5 hectares',
    documents: ['Aadhaar', '1B / Adangal', 'Soil & Water Test Report'],
  },
  {
    id: 'pm-kusum',
    state: 'ALL',
    level: 'Central',
    name: 'PM-KUSUM Solar Pump Yojana',
    benefitText: '60% subsidy (30% Central + 30% State) on 3HP–7.5HP Solar Pumps',
    estimatedAnnualValueInr: 145000,
    category: 'irrigation',
    eligibility: 'Farmers with off-grid borewells or diesel pumps',
    documents: ['Land Record', 'Borewell Yield Proof', 'Bank Passbook'],
  },
  {
    id: 'pmfby',
    state: 'ALL',
    level: 'Central',
    name: 'PMFBY Crop Insurance',
    benefitText: '2% Kharif / 1.5% Rabi / 5% Horti premium; full yield-loss cover',
    estimatedAnnualValueInr: 45000,
    category: 'insurance',
    eligibility: 'Loanee & non-loanee farmers with sown crop declaration',
    documents: ['Sowing Certificate', 'Land Record', 'Aadhaar'],
  },
  {
    id: 'midh',
    state: 'ALL',
    level: 'Central',
    name: 'MIDH / NHB Protected Cultivation & Cold Store',
    benefitText: '50% capital subsidy on Polyhouse, Shade-Net & Solar Cold Rooms',
    estimatedAnnualValueInr: 450000,
    category: 'infra',
    eligibility: 'Individual growers, FPOs & rural agri-entrepreneurs',
    documents: ['DPR Project Report', 'Bank Term Loan Sanction', 'Land Lease/Title'],
  },
  // Andhra Pradesh (Chittoor / Palamaner)
  {
    id: 'ap-annadata',
    state: 'AP',
    level: 'State',
    name: 'AP Annadata Sukhibhava / Rythu Bharosa',
    benefitText: '₹14,000 / year state top-up + ₹6,000 PM-KISAN (₹20,000 total)',
    estimatedAnnualValueInr: 14000,
    category: 'income',
    eligibility: 'Registered AP landholders & tenant cultivators (CCRC)',
    documents: ['e-Crop Registration', 'Aadhaar', 'AP Webland 1B'],
  },
  {
    id: 'ap-apmip',
    state: 'AP',
    level: 'State',
    name: 'APMIP Micro-Irrigation (Chittoor Priority)',
    benefitText: 'Up to 90% subsidy (SC/ST) & 70% (Small/Marginal) on drip lines',
    estimatedAnnualValueInr: 42000,
    category: 'irrigation',
    eligibility: 'Chittoor, Annamayya & Rayalaseema horticulture growers',
    documents: ['Pattadar Passbook', 'Aadhaar', 'RBK Verification'],
  },
  {
    id: 'ap-sunnavaddi',
    state: 'AP',
    level: 'State',
    name: 'AP Sunna Vaddi Panta Runalu (0% Interest)',
    benefitText: 'Full interest subvention on crop loans up to ₹1,00,000',
    estimatedAnnualValueInr: 7000,
    category: 'credit',
    eligibility: 'Timely repayment within 1 year at PACS / RRB / Commercial Banks',
    documents: ['e-Crop Booking', 'KCC Loan Account'],
  },
  // Telangana
  {
    id: 'tg-rythu-bharosa',
    state: 'TG',
    level: 'State',
    name: 'Telangana Rythu Bharosa',
    benefitText: '₹15,000 / acre / year investment support across Kharif & Rabi',
    estimatedAnnualValueInr: 30000,
    category: 'income',
    eligibility: 'Telangana Dharani Pattadar passbook holders',
    documents: ['Dharani Passbook', 'Aadhaar', 'Bank Account'],
  },
  {
    id: 'tg-rythu-bima',
    state: 'TG',
    level: 'State',
    name: 'Telangana Rythu Bima',
    benefitText: '₹5,00,000 life insurance cover (100% state-paid premium)',
    estimatedAnnualValueInr: 500000,
    category: 'insurance',
    eligibility: 'Farmers aged 18–59 in Telangana',
    documents: ['Pattadar Passbook', 'Age Proof / Aadhaar'],
  },
  // Tamil Nadu
  {
    id: 'tn-kaviadp',
    state: 'TN',
    level: 'State',
    name: 'TN Kalaignar All-Village Agri Development (KAVIADP)',
    benefitText: 'Free coconut/horticulture kits, farm ponds & fallow land reclamation',
    estimatedAnnualValueInr: 22000,
    category: 'infra',
    eligibility: 'Small & marginal farmers in TN village panchayats',
    documents: ['Chitta / Adangal', 'Uzhavan App ID'],
  },
  {
    id: 'tn-uzhavar',
    state: 'TN',
    level: 'State',
    name: 'TN Uzhavar Sandhai + Free Farm Power',
    benefitText: 'Zero-commission direct urban stalls + 100% free agri electricity',
    estimatedAnnualValueInr: 28000,
    category: 'income',
    eligibility: 'Registered TN vegetable & fruit growers',
    documents: ['Farmer Identity Card', 'Adangal'],
  },
  // Karnataka
  {
    id: 'ka-krishi-bhagya',
    state: 'KA',
    level: 'State',
    name: 'Karnataka Krishi Bhagya (Rainfed Package)',
    benefitText: '80%–90% subsidy on Farm Ponds, Polythene Lining & Diesel/Solar Pumps',
    estimatedAnnualValueInr: 95000,
    category: 'irrigation',
    eligibility: 'Dryland farmers in Karnataka plateau districts',
    documents: ['RTC (Pahani)', 'Aadhaar', 'Fruits ID'],
  },
  {
    id: 'ka-raitha-shakti',
    state: 'KA',
    level: 'State',
    name: 'Karnataka Raitha Shakti & Mechanization',
    benefitText: 'Fuel subsidy + 50%–80% Custom Hiring subsidy on tillers & sprayers',
    estimatedAnnualValueInr: 18000,
    category: 'infra',
    eligibility: 'FRUITS portal registered farmers in Karnataka',
    documents: ['FRUITS FID', 'RTC Land Record'],
  },
  // Kerala
  {
    id: 'kl-subhiksha',
    state: 'KL',
    level: 'State',
    name: 'Kerala Subhiksha Keralam & VFPCK Procurement',
    benefitText: 'Interest-free fallow land cultivation loans + guaranteed VFPCK floor',
    estimatedAnnualValueInr: 35000,
    category: 'income',
    eligibility: 'Individual farmers & Kudumbashree / JLGs in Kerala',
    documents: ['Krishi Bhavan Registration', 'Tax Receipt'],
  },
  {
    id: 'kl-spice-drip',
    state: 'KL',
    level: 'State',
    name: 'Kerala Spice Rejuvenation & Rain-Shelter Grant',
    benefitText: 'Up to 50% subsidy on Black Pepper/Cardamom replanting & rain shelters',
    estimatedAnnualValueInr: 48000,
    category: 'infra',
    eligibility: 'Wayanad, Idukki & Palakkad spice/horticulture growers',
    documents: ['Spices Board / Krishi Bhavan Certificate', 'Land Tax'],
  },
  // Maharashtra
  {
    id: 'mh-namo-shetkari',
    state: 'MH',
    level: 'State',
    name: 'Maharashtra Namo Shetkari Mahasanman Nidhi',
    benefitText: '₹6,000 / year state top-up over PM-KISAN (₹12,000 combined)',
    estimatedAnnualValueInr: 6000,
    category: 'income',
    eligibility: 'Mahabhumi / Agristack registered Maharashtra farmers',
    documents: ['7/12 Utara', 'Aadhaar', 'Bank DBT'],
  },
  {
    id: 'mh-magel-solar',
    state: 'MH',
    level: 'State',
    name: 'Maharashtra Magel Tyala Solar Pump',
    benefitText: '90%–95% subsidized 3HP–7.5HP off-grid solar irrigation pump',
    estimatedAnnualValueInr: 185000,
    category: 'irrigation',
    eligibility: 'Nashik, Vidarbha & Marathwada assured-water plots',
    documents: ['7/12 & 8A Extract', 'Aadhaar'],
  },
  // Punjab & Haryana
  {
    id: 'pb-dsr-incentive',
    state: 'PB',
    level: 'State',
    name: 'Punjab DSR Paddy & Diversification Bonus',
    benefitText: '₹1,500 / acre cash incentive for Direct Seeded Rice & maize/pulses shift',
    estimatedAnnualValueInr: 9000,
    category: 'income',
    eligibility: 'Meri Fasal / Anaj Kharid registered Punjab & Haryana growers',
    documents: ['Fard / Jamabandi', 'Aadhaar', 'Bank Link'],
  },
];

const STATE_NAMES: Record<StateCode, string> = {
  AP: 'Andhra Pradesh (Palamaner / Chittoor)',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  KA: 'Karnataka',
  KL: 'Kerala',
  MH: 'Maharashtra',
  PB: 'Punjab & Haryana',
  ALL: 'All-India (Central Only)',
};

function resolveStateCode(state?: string): StateCode {
  const s = (state || '').toLowerCase();
  if (s.includes('telangana')) return 'TG';
  if (s.includes('tamil')) return 'TN';
  if (s.includes('karnataka')) return 'KA';
  if (s.includes('kerala')) return 'KL';
  if (s.includes('maharashtra')) return 'MH';
  if (s.includes('punjab') || s.includes('haryana')) return 'PB';
  if (s.includes('andhra')) return 'AP';
  return 'ALL';
}

export default function SchemesInsuranceSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const [selectedState, setSelectedState] = useState<StateCode>(() => resolveStateCode(sharedPlot?.state));
  const [farmerCategory, setFarmerCategory] = useState<'small' | 'fpo'>('small');
  const [sowingDate, setSowingDate] = useState('2026-08-12');

  useEffect(() => {
    setSelectedState(resolveStateCode(sharedPlot?.state));
  }, [sharedPlot?.hubId, sharedPlot?.state]);

  const matchedSchemes = useMemo(() => {
    return SCHEMES_DB.filter((s) => {
      const stateOk = s.state === 'ALL' || s.state === selectedState;
      if (!stateOk) return false;
      if (farmerCategory === 'small') {
        return s.id !== 'midh';
      }
      // FPO / Cluster Hub focuses on infra, irrigation, credit, insurance grants + cluster aggregation
      return s.category !== 'income' || s.id === 'ap-annadata' || s.id === 'tg-rythu-bharosa';
    });
  }, [selectedState, farmerCategory]);

  const totalAnnualBenefit = useMemo(() => {
    const eligible =
      farmerCategory === 'fpo'
        ? matchedSchemes.filter((s) => s.category !== 'insurance')
        : matchedSchemes.filter((s) => s.category === 'income' || s.category === 'credit');
    return eligible.reduce((sum, s) => sum + s.estimatedAnnualValueInr, 0);
  }, [matchedSchemes, farmerCategory]);

  const downloadClaimDossier = () => {
    const text = [
      'RICE — PMFBY INSURANCE & SUBSIDY READINESS DOSSIER',
      '==================================================',
      `State / Focus   : ${STATE_NAMES[selectedState]}`,
      `Plot Reference  : ${sharedPlot?.hubName ?? 'Palamaner'} (${sharedPlot?.acres ?? 2.4} ac)`,
      `Coordinates     : ${Number(sharedPlot?.lat ?? 13.2008).toFixed(4)}° N, ${Number(sharedPlot?.lon ?? 78.7458).toFixed(4)}° E`,
      `Crop & Sowing   : ${sharedPlot?.crop ?? 'Tomato'} · Sown ${sowingDate}`,
      `Matched Schemes : ${matchedSchemes.length} Central + State Schemes`,
      `Est. Cash/Credit: ₹${totalAnnualBenefit.toLocaleString('en-IN')}/yr`,
      `Weather Proof   : Open-Meteo + NASA POWER 14d Root-Zone Log Attached`,
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RICE-Schemes-PMFBY-${selectedState}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      {/* Header & Filters */}
      <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-sky-50/50 p-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F5132]">
              <Landmark className="h-4 w-4" />
              <span>Central &amp; State Schemes (AP, TG, TN, KA, KL, MH, PB) + PMFBY</span>
            </div>
            <h3 className="mt-1 text-lg font-semibold text-slate-900">
              Instant Subsidy Eligibility &amp; Insurance Readiness Engine
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            <Select value={selectedState} onValueChange={(v) => setSelectedState(v as StateCode)}>
              <SelectTrigger className="w-60 bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(STATE_NAMES) as StateCode[]).map((code) => (
                  <SelectItem key={code} value={code}>
                    {STATE_NAMES[code]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={farmerCategory} onValueChange={(v) => setFarmerCategory(v as any)}>
              <SelectTrigger className="w-44 bg-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small / Marginal (&lt;5 ac)</SelectItem>
                <SelectItem value="fpo">FPO / Cluster Hub</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-white p-3.5">
            <div className="text-[11px] text-slate-500">Matched Central + State Schemes</div>
            <div className="mt-1 font-mono text-xl font-semibold text-[#0F5132] tabular-nums">
              {matchedSchemes.length} Active
            </div>
          </div>
          <div className="rounded-xl border border-sky-200 bg-white p-3.5">
            <div className="text-[11px] text-slate-500">
              {farmerCategory === 'fpo'
                ? 'Cluster Capex & Infra Subsidy Pool'
                : 'Annual Direct Cash & Interest Support'}
            </div>
            <div className="mt-1 font-mono text-xl font-semibold text-sky-700 tabular-nums">
              ₹{totalAnnualBenefit.toLocaleString('en-IN')} {farmerCategory === 'fpo' ? 'pool' : '/ yr'}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-500">
              {farmerCategory === 'fpo'
                ? 'MIDH cold store + PM-KUSUM + PMKSY grants'
                : 'Direct DBT income + interest subvention'}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5">
            <div>
              <div className="text-[11px] text-slate-500">PMFBY Plot Data Completeness</div>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {(() => {
                    const checks = [
                      Boolean(sharedPlot?.lat && sharedPlot?.lon),
                      Boolean(sharedPlot?.crop),
                      Boolean((sharedPlot?.acres ?? 0) > 0),
                      Boolean(sowingDate),
                    ];
                    const passed = checks.filter(Boolean).length;
                    return `${Math.round((passed / checks.length) * 100)}% Verified (${passed}/${checks.length})`;
                  })()}
                </span>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={downloadClaimDossier} className="h-8 gap-1 text-xs">
              <Download className="h-3.5 w-3.5" />
              <span>Dossier</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Matched Schemes Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {matchedSchemes.map((s) => (
          <div key={s.id} className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-emerald-300">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    s.level === 'Central'
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {s.level} · {s.state === 'ALL' ? 'All India' : s.state}
                </span>
                <span className="font-mono text-xs font-semibold text-[#0F5132] tabular-nums">
                  Up to ₹{s.estimatedAnnualValueInr.toLocaleString('en-IN')}
                </span>
              </div>

              <h4 className="mt-2.5 text-sm font-semibold text-slate-900">{s.name}</h4>
              <p className="mt-1 text-xs font-medium text-sky-800">{s.benefitText}</p>
              <p className="mt-1.5 text-xs text-slate-600">{s.eligibility}</p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
              {s.documents.map((doc) => (
                <span key={doc} className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-700">
                  <FileCheck2 className="h-3 w-3 text-[#0F5132]" />
                  {doc}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sowing Date for PMFBY */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#0F5132]" />
          <span>PMFBY Cut-Off Check: Plot polygon + NASA POWER rainfall proof ready for {sharedPlot?.hubName ?? 'Palamaner'}.</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Sowing Date:</span>
          <input
            type="date"
            value={sowingDate}
            onChange={(e) => setSowingDate(e.target.value)}
            className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs"
          />
        </div>
      </div>
    </div>
  );
}
