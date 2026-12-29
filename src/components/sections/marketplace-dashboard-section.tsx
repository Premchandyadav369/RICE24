'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormattedAiMarkdown } from '@/components/ui/formatted-ai-markdown';
import { AiThinkingBanner } from '@/components/ui/ai-thinking-banner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  ArrowRightLeft,
  CheckCircle2,
  SlidersHorizontal,
  ShieldAlert,
} from 'lucide-react';
import { useRiceOs } from '@/context/rice-os-context';
import type { MandiFeedItem, ArbitragePair } from '@/app/api/india-mandi/route';

interface MandiApiPayload {
  status: 'live' | 'reference_fallback';
  source: string;
  updatedAt: string;
  count: number;
  totalFetched: number;
  availableStates: string[];
  availableCommodities: string[];
  topRecommendations: {
    bestNetMandi: MandiFeedItem | null;
    bestHoldOpportunity: MandiFeedItem | null;
    mspAlertCount: number;
    arbitragePairs: ArbitragePair[];
  };
  mandis: MandiFeedItem[];
}

function getSignalBadgeClass(signal: MandiFeedItem['signal']) {
  switch (signal) {
    case 'Above MSP':
    case 'Sell Today':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Hold Cold-Store':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'Direct B2B':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'MSP Floor Alert':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200';
  }
}

export default function MarketplaceDashboardSection() {
  const { lang, activePlot, updatePlotFields } = useRiceOs();

  const [payload, setPayload] = useState<MandiApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedCommodity, setSelectedCommodity] = useState<string>('All');
  const [selectedSignal, setSelectedSignal] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllRows, setShowAllRows] = useState<boolean>(false);
  const [syncedRowId, setSyncedRowId] = useState<string | null>(null);

  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [aiModelLabel, setAiModelLabel] = useState<string>('openai/gpt-oss-120b');
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  const fetchLiveMandis = useCallback(async (stateParam = 'All', commodityParam = 'All') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '200' });
      if (stateParam !== 'All') params.set('state', stateParam);
      if (commodityParam !== 'All') params.set('commodity', commodityParam);

      const res = await fetch(`/api/india-mandi?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as MandiApiPayload;
        setPayload(data);
      }
    } catch {
      // Keep last known payload on transient network drop
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLiveMandis('All', 'All');
  }, [fetchLiveMandis]);

  const filteredData = useMemo(() => {
    const rows = payload?.mandis ?? [];
    const q = searchQuery.trim().toLowerCase();

    return rows.filter((row) => {
      if (selectedState !== 'All' && row.state !== selectedState) return false;
      if (selectedCommodity !== 'All' && row.commodity !== selectedCommodity) return false;
      if (selectedSignal !== 'All' && row.signal !== selectedSignal) return false;
      if (q) {
        const hay = `${row.commodity} ${row.variety} ${row.grade} ${row.market} ${row.district} ${row.state} ${row.signal}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [payload, selectedState, selectedCommodity, selectedSignal, searchQuery]);

  const displayedRows = showAllRows ? filteredData : filteredData.slice(0, 16);

  const chartData = useMemo(() => {
    return filteredData.slice(0, 8).map((row) => ({
      name: `${row.commodity.split('(')[0].trim().slice(0, 11)} · ${row.market.split(' ')[0].slice(0, 8)}`,
      modal: row.modalPerQ,
      net: row.netInHandPerQ,
    }));
  }, [filteredData]);

  const liveRecommendations = useMemo(() => {
    if (filteredData.length === 0) return payload?.topRecommendations ?? null;
    const bestNetMandi = [...filteredData].sort((a, b) => b.netInHandPerQ - a.netInHandPerQ)[0] ?? null;
    const bestHoldOpportunity = [...filteredData].sort((a, b) => b.spreadPct - a.spreadPct)[0] ?? null;
    const mspAlertCount = filteredData.filter((m) => m.signal === 'MSP Floor Alert').length;
    return {
      bestNetMandi,
      bestHoldOpportunity,
      mspAlertCount,
      arbitragePairs: payload?.topRecommendations?.arbitragePairs ?? [],
    };
  }, [filteredData, payload]);

  const syncRowToPlot = (row: MandiFeedItem) => {
    updatePlotFields({
      crop: row.commodity,
      mandiName: `${row.market} (${row.district})`,
      modalPricePerQ: row.modalPerQ,
      state: row.state,
      hubName: `${row.district}, ${row.state}`,
    });
    setSyncedRowId(row.id);
    setTimeout(() => setSyncedRowId(null), 2600);
  };

  const handleGenerateAiStrategy = async () => {
    setAiLoading(true);
    try {
      const sample = filteredData.slice(0, 8).map(
        (m) =>
          `${m.commodity} (${m.variety}) at ${m.market}, ${m.state}: Modal ₹${m.modalPerQ}/Q, Net ₹${m.netInHandPerQ}/Q, MSP ${
            m.mspPerQ ? `₹${m.mspPerQ}/Q` : 'N/A'
          }, Signal=${m.signal}`
      );
      const question = `Given these live AGMARKNET mandi quotes (${sample.join(' | ')}) and my active plot (${activePlot.acres} acres, ${activePlot.crop}, modal ₹${activePlot.modalPricePerQ}/Q in ${activePlot.state}), give a crisp 3-bullet Sell Today vs Cold-Store vs Arbitrage recommendation with exact ₹/Q targets.`;
      const res = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          model: 'openai/gpt-oss-120b',
          lang,
          plot: activePlot,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setAiAdvice(json.answer || 'No recommendation returned.');
        if (json.modelUsed) setAiModelLabel(json.modelUsed);
      } else {
        setAiAdvice('Unable to reach Groq recommendation engine right now.');
      }
    } catch {
      setAiAdvice('Network error while contacting Groq recommendation engine.');
    } finally {
      setAiLoading(false);
    }
  };

  const uniqueStates = payload?.availableStates ?? [];
  const uniqueCommodities = payload?.availableCommodities ?? [];

  return (
    <section id="marketplace" className="border-t border-slate-200 bg-white px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
                {lang === 'te' ? 'ఆల్-ఇండియా లైవ్ మండి & ధరల ఇంజిన్' : 'All-India All-Crop Mandi Intelligence'}
              </p>
              <Badge
                variant="outline"
                className={
                  payload?.status === 'live'
                    ? 'border-emerald-200 bg-emerald-50 font-mono text-[10px] text-emerald-800'
                    : 'border-amber-200 bg-amber-50 font-mono text-[10px] text-amber-800'
                }
              >
                {loading
                  ? 'Fetching AGMARKNET...'
                  : payload?.status === 'live'
                    ? `LIVE OGD · ${uniqueCommodities.length} Crops · ${uniqueStates.length} States`
                    : `Reference Feed · ${uniqueCommodities.length} Crops`}
              </Badge>
            </div>

            <h2 className="font-serif text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {lang === 'te'
                ? 'ఏ పంటకైనా రియల్-టైమ్ మండి సిఫార్సులు'
                : 'Unrestricted All-Crop Mandi Feed & Sell/Hold Engine'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {lang === 'te'
                ? 'గతంలో ఉన్న పరిమితులు లేకుండా data.gov.in ద్వారా అన్ని భారతీయ పంటలు, రాష్ట్రాలు, MSP పోలిక మరియు రవాణా తర్వాత నికర ధరలను తక్షణమే చూడండి.'
                : 'Live pan-India AGMARKNET arrivals across every reported commodity & variety — scored against CACP MSP, estimated logistics deduction, intra-day grade spread, and cross-mandi arbitrage.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchLiveMandis(selectedState, selectedCommodity)}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Syncing...' : 'Refresh AGMARKNET'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleGenerateAiStrategy()}
              disabled={aiLoading || filteredData.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 font-mono text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
            >
              <Sparkles className={`h-3.5 w-3.5 text-emerald-400 ${aiLoading ? 'animate-pulse' : ''}`} />
              <span>{aiLoading ? 'Running Groq AI...' : 'Groq AI Sell/Hold Plan'}</span>
            </button>
          </div>
        </div>

        {/* Live Search & Multi-Facet Filter Bar */}
        <div className="mb-8 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ANY crop, variety, district, state (e.g. Maize, Banana, Tomato, Onion...)"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <Select value={selectedCommodity} onValueChange={setSelectedCommodity}>
                <SelectTrigger className="h-10 bg-white">
                  <SelectValue placeholder="All Commodities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Crops ({uniqueCommodities.length})</SelectItem>
                  {uniqueCommodities.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select value={selectedState} onValueChange={setSelectedState}>
                <SelectTrigger className="h-10 bg-white">
                  <SelectValue placeholder="All States" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All States ({uniqueStates.length})</SelectItem>
                  {uniqueStates.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select value={selectedSignal} onValueChange={setSelectedSignal}>
                <SelectTrigger className="h-10 bg-white">
                  <SelectValue placeholder="All Signals" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Signals</SelectItem>
                  <SelectItem value="Sell Today">Sell Today</SelectItem>
                  <SelectItem value="Above MSP">Above MSP</SelectItem>
                  <SelectItem value="Hold Cold-Store">Hold Cold-Store</SelectItem>
                  <SelectItem value="Direct B2B">Direct B2B</SelectItem>
                  <SelectItem value="MSP Floor Alert">MSP Floor Alert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 font-mono">
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-700" />
              <span>
                Showing <strong className="text-slate-900">{filteredData.length}</strong> of{' '}
                {payload?.totalFetched ?? 0} live quotes · Active RICE Crop:{' '}
                <strong className="text-emerald-700">{activePlot.crop}</strong> (₹
                {activePlot.modalPricePerQ.toLocaleString('en-IN')}/Q)
              </span>
            </div>
            {(searchQuery || selectedCommodity !== 'All' || selectedState !== 'All' || selectedSignal !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCommodity('All');
                  setSelectedState('All');
                  setSelectedSignal('All');
                }}
                className="cursor-pointer font-mono font-semibold text-emerald-700 hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Top Smart Recommendations Strip */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          {/* Card 1: Best Net Realization */}
          <Card className="border-emerald-200 bg-emerald-50/40 shadow-sm">
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                  Best Net Realization
                </span>
                <TrendingUp className="h-4 w-4 text-emerald-700" />
              </div>
              {liveRecommendations?.bestNetMandi ? (
                <>
                  <p className="mt-2 font-serif text-lg font-semibold text-slate-900">
                    {liveRecommendations.bestNetMandi.commodity} · ₹
                    {liveRecommendations.bestNetMandi.netInHandPerQ.toLocaleString('en-IN')}/Q net
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {liveRecommendations.bestNetMandi.market}, {liveRecommendations.bestNetMandi.state} (Modal ₹
                    {liveRecommendations.bestNetMandi.modalPerQ.toLocaleString('en-IN')}/Q)
                  </p>
                  <button
                    type="button"
                    onClick={() => syncRowToPlot(liveRecommendations.bestNetMandi!)}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 font-mono text-[10px] font-semibold text-white hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Load into RICE Plot</span>
                  </button>
                </>
              ) : (
                <p className="mt-2 text-xs text-slate-500">Waiting for mandi records...</p>
              )}
            </CardContent>
          </Card>

          {/* Card 2: Cold-Store & Grade Spread Upside */}
          <Card className="border-sky-200 bg-sky-50/40 shadow-sm">
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-800">
                  Grade / Cold-Store Upside
                </span>
                <ArrowRightLeft className="h-4 w-4 text-sky-700" />
              </div>
              {liveRecommendations?.bestHoldOpportunity ? (
                <>
                  <p className="mt-2 font-serif text-lg font-semibold text-slate-900">
                    {liveRecommendations.bestHoldOpportunity.commodity} · +{liveRecommendations.bestHoldOpportunity.spreadPct}% band
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {liveRecommendations.bestHoldOpportunity.recommendationReason}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-xs text-slate-500">Calculating grade upside...</p>
              )}
            </CardContent>
          </Card>

          {/* Card 3: Arbitrage & MSP Floor Watch */}
          <Card className="border-amber-200 bg-amber-50/40 shadow-sm">
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-800">
                  Pan-India Arbitrage & MSP Watch
                </span>
                <ShieldAlert className="h-4 w-4 text-amber-700" />
              </div>
              {liveRecommendations?.arbitragePairs && liveRecommendations.arbitragePairs.length > 0 ? (
                <>
                  <p className="mt-2 font-serif text-lg font-semibold text-slate-900">
                    {liveRecommendations.arbitragePairs[0].commodity}: +₹
                    {liveRecommendations.arbitragePairs[0].grossSpreadPerQ.toLocaleString('en-IN')}/Q spread
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {liveRecommendations.arbitragePairs[0].buyMarket} (₹
                    {liveRecommendations.arbitragePairs[0].buyModalPerQ}) →{' '}
                    {liveRecommendations.arbitragePairs[0].sellMarket} (₹
                    {liveRecommendations.arbitragePairs[0].sellModalPerQ})
                  </p>
                </>
              ) : (
                <p className="mt-2 text-xs text-slate-600">
                  {liveRecommendations?.mspAlertCount ?? 0} markets trading below CACP MSP in current view.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Inline Groq AI Recommendation Banner (when triggered) */}
        {aiLoading && (
          <div className="mb-8">
            <AiThinkingBanner tone="dark" />
          </div>
        )}

        {!aiLoading && aiAdvice && (
          <div className="mb-8 rounded-xl border border-emerald-300 bg-slate-950 p-5 text-slate-100 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Groq {aiModelLabel} · Live Mandi Selling Strategy ({activePlot.crop})</span>
              </div>
              <button
                type="button"
                onClick={() => setAiAdvice('')}
                className="cursor-pointer font-mono text-[11px] text-slate-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>
            <FormattedAiMarkdown text={aiAdvice} tone="dark" />
          </div>
        )}

        {/* Table & Chart */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Live All-Crop Mandi Table */}
          <Card className="border-slate-200 bg-white shadow-sm lg:col-span-8">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif text-lg font-medium text-slate-900">
                  Live Commodity Quotes & Recommendation Engine
                </CardTitle>
                <span className="font-mono text-[11px] text-slate-500">₹ / Quintal (100 kg)</span>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                    <TableHead className="font-mono text-xs uppercase text-slate-500">Crop / Variety</TableHead>
                    <TableHead className="font-mono text-xs uppercase text-slate-500">APMC Mandi</TableHead>
                    <TableHead className="text-right font-mono text-xs uppercase text-slate-500">Modal (₹/Q)</TableHead>
                    <TableHead className="text-right font-mono text-xs uppercase text-slate-500">Net Est.</TableHead>
                    <TableHead className="font-mono text-xs uppercase text-slate-500">Signal & Reason</TableHead>
                    <TableHead className="text-right font-mono text-xs uppercase text-slate-500">Sync</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedRows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-slate-50/60">
                      <TableCell>
                        <p className="font-medium text-slate-900">{row.commodity}</p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {row.variety} · {row.grade}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-slate-800">{row.market}</p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {row.district}, {row.state}
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        <p className="font-semibold text-slate-900">₹{row.modalPerQ.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-slate-400">
                          {row.minPerQ.toLocaleString('en-IN')}–{row.maxPerQ.toLocaleString('en-IN')}
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-mono tabular-nums">
                        <p className="font-semibold text-emerald-700">₹{row.netInHandPerQ.toLocaleString('en-IN')}</p>
                        <p className="text-[10px] text-slate-400">
                          {row.mspPerQ ? `MSP ₹${row.mspPerQ}` : `+${row.spreadPct}% spread`}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-[230px]">
                        <Badge variant="outline" className={`font-mono text-[10px] ${getSignalBadgeClass(row.signal)}`}>
                          {row.signal}
                        </Badge>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600">
                          {row.recommendationReason}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          onClick={() => syncRowToPlot(row)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                            syncedRowId === row.id
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:border-emerald-500 hover:text-emerald-700'
                          }`}
                        >
                          {syncedRowId === row.id ? 'Loaded ✓' : 'Use Crop'}
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}

                  {displayedRows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-500">
                        {loading
                          ? 'Loading live pan-India commodity records from AGMARKNET...'
                          : 'No mandi rows match those filters. Clear a filter or search another crop.'}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {filteredData.length > 16 && (
                <div className="border-t border-slate-100 p-3 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAllRows((prev) => !prev)}
                    className="cursor-pointer font-mono text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    {showAllRows
                      ? 'Collapse to Top 16 Rows'
                      : `Show All ${filteredData.length} Matching Commodity Rows`}
                  </button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Modal vs Net In-Hand Comparison Chart */}
          <Card className="border-slate-200 bg-white shadow-sm lg:col-span-4">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="font-serif text-lg font-medium text-slate-900">
                Modal vs. Net Realization
              </CardTitle>
              <p className="font-mono text-xs text-slate-500">
                Top {chartData.length} filtered APMC quotes (₹/Quintal)
              </p>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="modal" name="Modal ₹/Q" fill="#0f172a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="net" name="Net In-Hand ₹/Q" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                <p>
                  <strong className="text-slate-900">Data Source:</strong> {payload?.source ?? 'AGMARKNET'}
                </p>
                <p>
                  Clicking <strong className="text-emerald-700">Use Crop</strong> syncs that live commodity &amp; ₹/Q
                  modal rate directly into RICE Fertigation, WHR Credit, Khata, and the 6-Reality Digital Twin.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
