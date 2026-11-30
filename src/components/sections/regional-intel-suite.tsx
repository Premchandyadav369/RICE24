'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Flame, Droplets, CloudRain, Sprout, Scale, Beaker } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';

interface GeocodeIntel {
  status: string;
  source: string;
  query: string;
  displayName: string;
  lat: number;
  lon: number;
  icar: {
    zone: string;
    soilOrder: string;
    micronutrientAlert: string;
    kharif: string[];
    rabi: string[];
  };
  current: {
    tempC: number;
    humidityPct: number;
    windKmh: number;
    soilMoisturePct: number;
    avgEt0: number;
    totalRain7d: number;
    totalGdd7d: number;
  };
  risks: {
    waterStressRisk: string;
    floodRisk: string;
    heatRisk: string;
  };
  forecast7d: {
    date: string;
    tempMaxC: number;
    tempMinC: number;
    rainMm: number;
    et0Mm: number;
    gdd: number;
  }[];
}

interface MandiMspRow {
  id: string;
  mandi: string;
  state: string;
  commodity: string;
  modalPrice: number;
  mspBenchmark: number | null;
  arrivalsTonnes: number;
  change7dPct: number;
  signal: string;
}

export default function RegionalIntelSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const [geoQuery, setGeoQuery] = useState(sharedPlot?.hubName ? `${sharedPlot.hubName}` : 'Palamaner, Chittoor');
  const [geoData, setGeoData] = useState<GeocodeIntel | null>(null);
  const [loadingGeo, setLoadingGeo] = useState(false);

  const [mandis, setMandis] = useState<MandiMspRow[]>([]);

  const fetchGeocodeIntel = async (q: string) => {
    setLoadingGeo(true);
    try {
      const res = await fetch(`/api/india-geocode?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setGeoData(data);
    } finally {
      setLoadingGeo(false);
    }
  };

  useEffect(() => {
    fetchGeocodeIntel(sharedPlot?.hubName || 'Palamaner, Chittoor');
    fetch('/api/india-mandi')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.mandis)) setMandis(d.mandis);
      })
      .catch(() => {});
  }, [sharedPlot?.hubName]);

  const riskBadge = (level: string) => {
    if (level === 'High') return 'border-rose-200 bg-rose-50 text-rose-800';
    if (level === 'Moderate') return 'border-amber-200 bg-amber-50 text-amber-800';
    return 'border-emerald-200 bg-emerald-50 text-emerald-800';
  };

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      {/* 1. Any-PIN / Any-Village India Geocoder & GDD Engine */}
      <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/40 via-white to-sky-50/50 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold text-sky-700">
              All-India PIN / Mandal Geocoder · 15 ICAR Agro-Climatic Zones
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-slate-900">
              Live 7-Day GDD, Climate Risk &amp; Micronutrient Baseline
            </h3>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchGeocodeIntel(geoQuery);
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                value={geoQuery}
                onChange={(e) => setGeoQuery(e.target.value)}
                placeholder="Any PIN or town (e.g. 517408, Kuppam)"
                className="w-64 bg-white pl-8 text-xs"
              />
            </div>
            <Button type="submit" size="sm" disabled={loadingGeo} className="bg-[#0F5132] text-xs text-white">
              {loadingGeo ? 'Loading...' : 'Analyze'}
            </Button>
          </form>
        </div>

        {/* Quick location chips */}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          {['Palamaner, 517408', 'Madanapalle, Chittoor', 'Kuppam, Chittoor', 'Guntur, AP', 'Ludhiana, Punjab', 'Wayanad, Kerala'].map(
            (chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setGeoQuery(chip);
                  fetchGeocodeIntel(chip);
                }}
                className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 font-medium text-sky-900 hover:bg-sky-100"
              >
                {chip}
              </button>
            )
          )}
        </div>

        {geoData && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs">
              <div className="font-medium text-slate-900">{geoData.displayName}</div>
              <div className="font-mono text-sky-700">
                {geoData.lat.toFixed(4)}° N, {geoData.lon.toFixed(4)}° E · {geoData.icar.zone}
              </div>
            </div>

            {/* 4 Key Climate & GDD Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Flame className="h-3.5 w-3.5 text-amber-600" />
                  <span>7-Day GDD (Base 10°C)</span>
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                  {geoData.current.totalGdd7d} °Cd
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">Phenology heat units</div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <CloudRain className="h-3.5 w-3.5 text-sky-600" />
                  <span>7-Day Forecast Rain</span>
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-sky-700 tabular-nums">
                  {geoData.current.totalRain7d} mm
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">Avg ET₀ {geoData.current.avgEt0} mm/d</div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Droplets className="h-3.5 w-3.5 text-emerald-700" />
                  <span>Topsoil Moisture</span>
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-emerald-800 tabular-nums">
                  {geoData.current.soilMoisturePct}%
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">{geoData.icar.soilOrder}</div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <div className="text-xs text-slate-500">Regional Risk Matrix</div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${riskBadge(geoData.risks.waterStressRisk)}`}>
                    Drought: {geoData.risks.waterStressRisk}
                  </span>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${riskBadge(geoData.risks.floodRisk)}`}>
                    Flood: {geoData.risks.floodRisk}
                  </span>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${riskBadge(geoData.risks.heatRisk)}`}>
                    Heat: {geoData.risks.heatRisk}
                  </span>
                </div>
              </div>
            </div>

            {/* Micronutrient & Seasonal Crop Calendar */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F5132]">
                  <Beaker className="h-4 w-4" />
                  <span>Regional Micronutrient Baseline (NPK + Zn / B / S)</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {geoData.icar.micronutrientAlert}
                </p>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-sky-900">
                  <Sprout className="h-4 w-4 text-sky-700" />
                  <span>ICAR Seasonal Crop Calendar</span>
                </div>
                <div className="mt-2 space-y-1.5 text-sm text-slate-700">
                  <div>
                    <strong className="text-slate-900">Kharif:</strong> {geoData.icar.kharif.join(', ')}
                  </div>
                  <div>
                    <strong className="text-slate-900">Rabi:</strong> {geoData.icar.rabi.join(', ')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. MSP Benchmark vs. Live APMC Spread */}
      <div className="rounded-xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Scale className="h-4 w-4 text-[#0F5132]" />
            <span>Palamaner, Chittoor &amp; National MSP vs. APMC Spread</span>
          </div>
          <span className="font-mono text-xs text-slate-500">CACP MSP Reference vs. Modal</span>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-xs">Mandi &amp; Commodity</TableHead>
                <TableHead className="text-right text-xs">APMC Modal</TableHead>
                <TableHead className="text-right text-xs">Govt MSP</TableHead>
                <TableHead className="text-right text-xs">MSP Spread</TableHead>
                <TableHead className="text-right text-xs">Action Signal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mandis.map((m) => {
                const spread = m.mspBenchmark ? m.modalPrice - m.mspBenchmark : null;
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="font-medium text-slate-900">{m.mandi}</div>
                      <div className="text-xs text-slate-500">
                        {m.commodity} · {m.arrivalsTonnes} t/d
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm font-semibold tabular-nums">
                      ₹{m.modalPrice.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-slate-500 tabular-nums">
                      {m.mspBenchmark ? `₹${m.mspBenchmark.toLocaleString('en-IN')}` : 'Non-MSP (Horti)'}
                    </TableCell>
                    <TableCell
                      className={`text-right font-mono text-xs font-medium tabular-nums ${
                        spread === null
                          ? 'text-slate-400'
                          : spread >= 0
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {spread === null ? '—' : `${spread >= 0 ? '+' : ''}₹${spread}`}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          m.signal === 'Sell Today'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : m.signal === 'Hold 21 Days'
                            ? 'bg-sky-50 text-sky-800 border border-sky-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {m.signal}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
