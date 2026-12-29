'use client';

import { useState, useEffect } from 'react';
import { FlaskConical, ArrowRightLeft, Sparkles, CheckCircle2, TrendingUp } from 'lucide-react';
import { DEFAULT_PLOT_CONTEXT, type SharedPlotContext } from '@/types/rice-context';

interface SoilMandiArbitrageSuiteProps {
  sharedPlot?: SharedPlotContext;
}

export default function SoilMandiArbitrageSuite({
  sharedPlot = DEFAULT_PLOT_CONTEXT,
}: SoilMandiArbitrageSuiteProps) {
  const [subTab, setSubTab] = useState<'soil' | 'arbitrage'>('soil');

  // Soil Health Card (NPK + OC)
  const [nitrogen, setNitrogen] = useState(195); // kg/ha
  const [phosphorus, setPhosphorus] = useState(22); // kg/ha
  const [potassium, setPotassium] = useState(210); // kg/ha
  const [organicCarbon, setOrganicCarbon] = useState(0.52); // %

  // Cross-Mandi Arbitrage (auto-syncs lot size when active plot hub or acres changes)
  const cropLower = sharedPlot.crop.toLowerCase();
  const estYieldPerAc = cropLower.includes('tomato') ? 85 : cropLower.includes('paddy') || cropLower.includes('wheat') ? 26 : cropLower.includes('mango') ? 42 : 38;
  const [yieldQuintals, setYieldQuintals] = useState(Math.round(sharedPlot.acres * estYieldPerAc));
  const [distanceKm, setDistanceKm] = useState(145);

  useEffect(() => {
    setYieldQuintals(Math.max(10, Math.min(400, Math.round(sharedPlot.acres * estYieldPerAc))));
  }, [sharedPlot.hubId, sharedPlot.acres, estYieldPerAc]);

  // Soil Calculations
  const nDeficit = Math.max(0, 280 - nitrogen);
  const pDeficit = Math.max(0, 45 - phosphorus);
  const kDeficit = Math.max(0, 260 - potassium);

  const ureaKgAc = Math.round((nDeficit * 0.4) / 0.46);
  const dapKgAc = Math.round((pDeficit * 0.4) / 0.46);
  const mopKgAc = Math.round((kDeficit * 0.4) / 0.6);
  const bioSavingsPerAcre = organicCarbon >= 0.65 ? 2400 : 1450;

  const phStatus =
    sharedPlot.soilPh < 5.8
      ? 'Acidic — Apply Agricultural Lime (200 kg/ac)'
      : sharedPlot.soilPh > 7.6
        ? 'Alkaline — Apply Gypsum (250 kg/ac) + Sulphur'
        : 'Optimal Nutrient Availability Window';

  // Mandi Arbitrage Calculations
  const basePrice = sharedPlot.modalPricePerQ;
  const channels = [
    {
      name: 'Farm-Gate Trader',
      grossPerQ: Math.round(basePrice * 0.82),
      haulagePerQ: 0,
      commissionPct: 0,
      note: 'Immediate pickup, heavy middleman haircut',
    },
    {
      name: sharedPlot.mandiName,
      grossPerQ: basePrice,
      haulagePerQ: 65,
      commissionPct: 2.5,
      note: 'Local APMC modal auction',
    },
    {
      name: 'Regional Mega-Mandi (Koyambedu / Yeshwanthpur / Guntur)',
      grossPerQ: Math.round(basePrice * 1.18),
      haulagePerQ: Math.round(distanceKm * 1.35),
      commissionPct: 2.0,
      note: `${distanceKm} km OSRM reefer/mini-truck haul`,
    },
    {
      name: 'RICE Direct B2B + Micro-Cold',
      grossPerQ: Math.round(basePrice * 1.24),
      haulagePerQ: 95,
      commissionPct: 0.5,
      note: 'QR-verified Grade-A lot + T+0 UPI settlement',
    },
  ].map((c) => {
    const netPerQ = Math.round(c.grossPerQ * (1 - c.commissionPct / 100) - c.haulagePerQ);
    return {
      ...c,
      netPerQ,
      totalNet: netPerQ * yieldQuintals,
    };
  });

  const bestChannel = channels.reduce((best, curr) =>
    curr.netPerQ > best.netPerQ ? curr : best
  );

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-950 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
              <Sparkles className="h-3 w-3" />
              Agronomy &amp; Market Arbitrage
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {sharedPlot.hubName} · {sharedPlot.soilType} (pH {sharedPlot.soilPh})
            </span>
          </div>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950">
            Soil Health Card NPK Prescription &amp; Cross-Mandi Net Arbitrage Matrix
          </h3>
        </div>

        <div className="inline-flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setSubTab('soil')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'soil'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5 text-emerald-700" />
            <span>Soil NPK &amp; Bio-Inputs</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('arbitrage')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'arbitrage'
                ? 'bg-white text-slate-950 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5 text-sky-700" />
            <span>Cross-Mandi Arbitrage</span>
          </button>
        </div>
      </div>

      {subTab === 'soil' && (
        <div className="rice-panel-enter mt-5 grid gap-5 lg:grid-cols-3">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Soil Health Card Inputs (kg/ha &amp; %)
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Available Nitrogen (N)</span>
                <span className="font-mono font-semibold tabular-nums">{nitrogen} kg/ha</span>
              </div>
              <input
                type="range"
                min={80}
                max={340}
                step={5}
                value={nitrogen}
                onChange={(e) => setNitrogen(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Available Phosphorus (P)</span>
                <span className="font-mono font-semibold tabular-nums">{phosphorus} kg/ha</span>
              </div>
              <input
                type="range"
                min={8}
                max={65}
                step={1}
                value={phosphorus}
                onChange={(e) => setPhosphorus(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Available Potassium (K)</span>
                <span className="font-mono font-semibold tabular-nums">{potassium} kg/ha</span>
              </div>
              <input
                type="range"
                min={90}
                max={340}
                step={5}
                value={potassium}
                onChange={(e) => setPotassium(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Organic Carbon (OC %)</span>
                <span className="font-mono font-semibold tabular-nums">{organicCarbon}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1.2}
                step={0.04}
                value={organicCarbon}
                onChange={(e) => setOrganicCarbon(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-500">
                pH &amp; Buffering Diagnosis ({sharedPlot.soilType} · pH {sharedPlot.soilPh})
              </div>
              <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{phStatus}</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-[11px] font-medium text-slate-500">Neem-Coated Urea</div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  {ureaKgAc} kg/ac
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {(ureaKgAc / 50).toFixed(1)} bags (Target 280 N)
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-[11px] font-medium text-slate-500">DAP / Rock Phos</div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  {dapKgAc} kg/ac
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {(dapKgAc / 50).toFixed(1)} bags (Target 45 P)
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-[11px] font-medium text-slate-500">MOP (Potash)</div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-950 tabular-nums">
                  {mopKgAc} kg/ac
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {(mopKgAc / 50).toFixed(1)} bags (Target 260 K)
                </div>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="text-[11px] font-medium text-emerald-800">Bio-Input Savings</div>
                <div className="mt-1 font-mono text-xl font-semibold text-emerald-950 tabular-nums">
                  ₹{bioSavingsPerAcre.toLocaleString('en-IN')}/ac
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 text-xs text-sky-950">
              <strong>s4ag Bio-Consortium Protocol:</strong> Pair reduced synthetic basal dose with{' '}
              <em>Azospirillum + PSB + Potash Mobilizing Bacteria (2 L/ac via drip)</em> and{' '}
              <em>Zinc Sulphate 10 kg/ac</em> for {sharedPlot.crop}.
            </div>
          </div>
        </div>
      )}

      {subTab === 'arbitrage' && (
        <div className="rice-panel-enter mt-5 space-y-4">
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Harvest Lot Size (Quintals)</span>
                <span className="font-mono font-semibold tabular-nums">{yieldQuintals} q</span>
              </div>
              <input
                type="range"
                min={10}
                max={400}
                step={5}
                value={yieldQuintals}
                onChange={(e) => setYieldQuintals(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-700">
                <span>Regional Mega-Mandi Distance (km)</span>
                <span className="font-mono font-semibold tabular-nums">{distanceKm} km</span>
              </div>
              <input
                type="range"
                min={30}
                max={450}
                step={5}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#0F5132]"
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {channels.map((ch) => {
              const isWinner = ch.name === bestChannel.name;
              return (
                <div
                  key={ch.name}
                  className={`rounded-xl border p-4 ${
                    isWinner
                      ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-semibold text-slate-900">{ch.name}</div>
                    {isWinner && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-white">
                        <TrendingUp className="h-2.5 w-2.5" />
                        Best Net
                      </span>
                    )}
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold text-slate-950 tabular-nums">
                    ₹{ch.netPerQ.toLocaleString('en-IN')}/q
                  </div>
                  <div className="mt-1 font-mono text-xs font-medium text-emerald-800 tabular-nums">
                    Total: ₹{ch.totalNet.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-2 space-y-0.5 border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 tabular-nums">
                    <div>Gross: ₹{ch.grossPerQ}/q · Fee: {ch.commissionPct}%</div>
                    <div>Haulage: -₹{ch.haulagePerQ}/q</div>
                    <div className="text-slate-600">{ch.note}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
