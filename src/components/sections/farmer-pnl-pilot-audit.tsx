'use client';

import React, { useMemo, useState } from 'react';
import { Check, ClipboardCheck, Copy, IndianRupee } from 'lucide-react';
import {
  CROP_PICTOGRAM_SPECS,
  CibrcSafetyStamp,
  ColdThermometerBadge,
  DripEmitterIcon,
  FertilizerBagIcon,
  PattaTitleLockSeal,
} from '@/components/icons/agri-pictograms';

export function FarmerPnlPilotAudit() {
  const [farmerOrFpo, setFarmerOrFpo] = useState('Palamaner Vegetable FPO (Pilot Block A)');
  const [district, setDistrict] = useState('Chittoor, Andhra Pradesh');
  const [crop, setCrop] = useState('Tomato');
  const [acres, setAcres] = useState(2.0);
  const [grossRevenue, setGrossRevenue] = useState(82000);
  const [pumpingSpend, setPumpingSpend] = useState(18000);
  const [fertilizerSpend, setFertilizerSpend] = useState(14500);
  const [pesticideSpend, setPesticideSpend] = useState(11500);
  const [spoilagePct, setSpoilagePct] = useState(22);
  const [loanPrincipal, setLoanPrincipal] = useState(45000);
  const [loanApr, setLoanApr] = useState(36);
  const [copiedLoi, setCopiedLoi] = useState(false);

  const audit = useMemo(() => {
    const ac = Math.max(0.25, acres);
    const interestPaid = Math.round(loanPrincipal * (loanApr / 100) * 0.5);
    const spoilageLost = Math.round(grossRevenue * (spoilagePct / 100));
    const cashCost = Math.round(pumpingSpend + fertilizerSpend + pesticideSpend + interestPaid);
    const baselineNet = Math.round(grossRevenue - spoilageLost - cashCost);
    const baselinePerAcre = Math.round(baselineNet / ac);

    const waterSaving = Math.round(pumpingSpend * 0.35);
    const inputSaving = Math.round((fertilizerSpend + pesticideSpend) * 0.28);
    const coldRecovery = Math.round(Math.max(0, spoilageLost - grossRevenue * 0.04));
    const interestSaving = Math.round(Math.max(0, interestPaid - loanPrincipal * 0.035));
    const totalRecovery = waterSaving + inputSaving + coldRecovery + interestSaving;
    const projectedPerAcre = Math.round((baselineNet + totalRecovery) / ac);

    return {
      interestPaid,
      spoilageLost,
      cashCost,
      baselineNet,
      baselinePerAcre,
      waterSaving,
      inputSaving,
      coldRecovery,
      interestSaving,
      totalRecovery,
      projectedPerAcre,
      upliftPerAcre: projectedPerAcre - baselinePerAcre,
    };
  }, [acres, grossRevenue, pumpingSpend, fertilizerSpend, pesticideSpend, spoilagePct, loanPrincipal, loanApr]);

  const loiText = [
    'RICE BHARAT — NON-DILUTIVE 30-ACRE FPO PILOT LOI & BASELINE P&L BRIEF',
    `FPO / Grower: ${farmerOrFpo}`,
    `District: ${district} | Primary Crop: ${crop} | Plot Sampled: ${acres} acres`,
    `Audited 12-Mo Baseline Net: Rs ${audit.baselinePerAcre.toLocaleString('en-IN')}/acre (Spoilage leak: Rs ${audit.spoilageLost.toLocaleString('en-IN')}, Informal interest leak: Rs ${audit.interestPaid.toLocaleString('en-IN')})`,
    `Projected Post-Pilot Net (FAO-56 + 10km Solar Cold + e-NWR): Rs ${audit.projectedPerAcre.toLocaleString('en-IN')}/acre (+Rs ${audit.upliftPerAcre.toLocaleString('en-IN')}/acre uplift)`,
    'Governance Guarantee: 100% Patta Land Ownership Retained by Farmers; Zero Land Title Transfer.',
  ].join('\n');

  const copyLoi = async () => {
    try {
      await navigator.clipboard.writeText(loiText);
      setCopiedLoi(true);
      setTimeout(() => setCopiedLoi(false), 1800);
    } catch {}
  };

  return (
    <div className="mb-12 rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
            <ClipboardCheck className="h-3 w-3" />
            Field Discovery Tool · Real 12-Month Cost Audit
          </div>
          <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
            12-Month Farmer P&amp;L Baseline Auditor &amp; Zero-Title FPO Pilot LOI
          </h3>
          <p className="mt-1 max-w-2xl text-xs text-slate-600 sm:text-sm">
            Plug in an actual farmer&apos;s real 12-month spend on pumping, fertilizer, sprays, spoilage crates, and informal debt to pinpoint exact ₹/acre margin leaks before signing a 30–50 acre pilot.
          </p>
        </div>
        <button
          type="button"
          onClick={copyLoi}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0A3B1E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#082d17]"
        >
          {copiedLoi ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copiedLoi ? 'LOI Brief Copied ✓' : 'Copy FPO Pilot LOI Draft'}</span>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[10px] font-bold uppercase text-slate-500">Quick Crop Select:</span>
        {CROP_PICTOGRAM_SPECS.map((c) => {
          const active = crop.toLowerCase() === c.name.toLowerCase();
          return (
            <button
              key={c.name}
              type="button"
              onClick={() => setCrop(c.name)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                active ? `${c.color} ring-1 ring-slate-900/20 shadow-2xs` : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c.renderIcon()}
              <span>{c.name}</span>
              <span className="text-[10px] font-normal opacity-75">({c.labelTe})</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
          <label className="block sm:col-span-2">
            <span className="font-semibold text-slate-700">Farmer / FPO Collective Name</span>
            <input
              value={farmerOrFpo}
              onChange={(e) => setFarmerOrFpo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-medium text-slate-900"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">District &amp; Crop</span>
            <input
              value={`${district} (${crop})`}
              onChange={(e) => {
                setDistrict(e.target.value.split('(')[0].trim());
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-medium text-slate-900"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Cultivated Acres</span>
            <input
              type="number"
              min={0.5}
              step={0.5}
              value={acres}
              onChange={(e) => setAcres(Number(e.target.value) || 1)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-[#FAF8F2] px-3 py-2 font-mono font-bold text-slate-900"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Gross Harvest Value (₹/yr)</span>
            <input
              type="number"
              step={2000}
              value={grossRevenue}
              onChange={(e) => setGrossRevenue(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
          </label>
          <label className="block">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <DripEmitterIcon className="h-4 w-4 text-sky-600" />
              <span>Pumping / Diesel / Borewell (₹)</span>
            </span>
            <input
              type="number"
              step={500}
              value={pumpingSpend}
              onChange={(e) => setPumpingSpend(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
          </label>
          <label className="block">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              <FertilizerBagIcon className="h-4 w-4 text-emerald-700" />
              <span>Urea / DAP / MOP Bags Spend (₹)</span>
            </span>
            <input
              type="number"
              step={500}
              value={fertilizerSpend}
              onChange={(e) => setFertilizerSpend(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Pesticide / Chemical Sprays (₹)</span>
            <input
              type="number"
              step={500}
              value={pesticideSpend}
              onChange={(e) => setPesticideSpend(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono font-bold text-slate-900"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Post-Harvest Spoilage ({spoilagePct}%)</span>
            <input
              type="range"
              min={2}
              max={45}
              value={spoilagePct}
              onChange={(e) => setSpoilagePct(Number(e.target.value))}
              className="mt-2.5 w-full accent-rose-600"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-slate-700">Loan Principal / APR ({loanApr}%)</span>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                step={2500}
                value={loanPrincipal}
                onChange={(e) => setLoanPrincipal(Number(e.target.value) || 0)}
                className="w-2/3 rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono font-bold text-slate-900"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={loanApr}
                onChange={(e) => setLoanApr(Number(e.target.value) || 0)}
                className="w-1/3 rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-mono font-bold text-rose-700"
              />
            </div>
          </label>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#071D12] p-5 text-white">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-emerald-300">
              <span>Audited Baseline vs RICE Pilot</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-amber-300">{crop} · {acres} ac</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-3">
                <div className="text-[10px] text-rose-200">CURRENT NET / ACRE</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-xl font-extrabold text-white">
                  <IndianRupee className="h-4 w-4 text-rose-300" />
                  {audit.baselinePerAcre.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[10px] text-rose-200/80">
                  Spoilage -₹{audit.spoilageLost.toLocaleString('en-IN')} · Debt -₹{audit.interestPaid.toLocaleString('en-IN')}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/50 p-3">
                <div className="text-[10px] text-emerald-200">PROJECTED RICE / ACRE</div>
                <div className="mt-1 flex items-center gap-1 font-mono text-xl font-extrabold text-emerald-300">
                  <IndianRupee className="h-4 w-4 text-emerald-300" />
                  {audit.projectedPerAcre.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[10px] font-bold text-amber-300">
                  +₹{audit.upliftPerAcre.toLocaleString('en-IN')}/ac recovered
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-xs text-slate-200">
              <div className="flex justify-between border-b border-white/10 pb-1">
                <span>10 km Cold Chain (22% → 4% loss)</span>
                <span className="font-mono font-bold text-emerald-300">+₹{audit.coldRecovery.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-1">
                <span>VRA Bio-NPK + IPM (-28% spend)</span>
                <span className="font-mono font-bold text-emerald-300">+₹{audit.inputSaving.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-1">
                <span>FAO-56 Pump Cut + e-NWR Credit</span>
                <span className="font-mono font-bold text-emerald-300">+₹{(audit.waterSaving + audit.interestSaving).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              <ColdThermometerBadge ambientC={38} coldC={12.5} />
              <CibrcSafetyStamp safe />
            </div>
            <PattaTitleLockSeal compact />
          </div>
        </div>
      </div>
    </div>
  );
}
