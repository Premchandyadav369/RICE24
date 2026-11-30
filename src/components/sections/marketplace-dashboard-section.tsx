'use client';

import { useState, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { TrendingUp, Truck } from 'lucide-react';

interface MandiRow {
  id: number;
  cropName: string;
  demand: string;
  modalPricePerQ: number;
  transportPerQ: number;
  distanceKm: number;
  mandi: string;
  district: string;
  change7d: string;
}

const MANDI_DATA: MandiRow[] = [
  { id: 1, cropName: 'Tomatoes (Hybrid)', demand: '420 tonnes/day', modalPricePerQ: 3200, transportPerQ: 45, distanceKm: 6, mandi: 'Madanapalle APMC', district: 'Chittoor', change7d: '+8.4%' },
  { id: 2, cropName: 'Tomatoes (Hybrid)', demand: '180 tonnes/day', modalPricePerQ: 3500, transportPerQ: 250, distanceKm: 115, mandi: 'Tirupati Wholesale', district: 'Tirupati', change7d: '+11.2%' },
  { id: 3, cropName: 'Chillies (Guntur Sannam)', demand: '240 tonnes/day', modalPricePerQ: 15200, transportPerQ: 180, distanceKm: 64, mandi: 'Guntur Mirchi Yard', district: 'Guntur', change7d: '+4.1%' },
  { id: 4, cropName: 'Rice (Sona Masoori)', demand: '650 tonnes/day', modalPricePerQ: 2640, transportPerQ: 95, distanceKm: 32, mandi: 'Kurnool Millers Hub', district: 'Kurnool', change7d: '+2.3%' },
  { id: 5, cropName: 'Groundnut (Kadiri-6)', demand: '120 tonnes/day', modalPricePerQ: 6420, transportPerQ: 110, distanceKm: 38, mandi: 'Palamaner Yard', district: 'Chittoor', change7d: '+1.8%' },
  { id: 6, cropName: 'Mangoes (Banganapalli)', demand: '310 tonnes/day', modalPricePerQ: 4850, transportPerQ: 130, distanceKm: 44, mandi: 'Chittoor Fruit Market', district: 'Chittoor', change7d: '+6.0%' },
];

const PRICE_HISTORY = [
  { month: 'Apr', tomato: 2150, paddy: 2480 },
  { month: 'May', tomato: 2400, paddy: 2510 },
  { month: 'Jun', tomato: 2780, paddy: 2540 },
  { month: 'Jul', tomato: 2950, paddy: 2590 },
  { month: 'Aug', tomato: 3040, paddy: 2610 },
  { month: 'Sep', tomato: 3200, paddy: 2640 },
];

const chartConfig = {
  tomato: { label: 'Tomato Modal (₹/q)', color: 'hsl(var(--chart-1))' },
  paddy: { label: 'Sona Masoori Paddy (₹/q)', color: 'hsl(var(--chart-2))' },
} satisfies ChartConfig;

const CROPS = ['All', 'Tomatoes (Hybrid)', 'Chillies (Guntur Sannam)', 'Rice (Sona Masoori)', 'Groundnut (Kadiri-6)', 'Mangoes (Banganapalli)'];
const DISTRICTS = ['All', 'Chittoor', 'Tirupati', 'Guntur', 'Kurnool'];

export default function MarketplaceDashboardSection() {
  const [selectedCrop, setSelectedCrop] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All');

  const filteredData = useMemo(() => {
    return MANDI_DATA.filter((item) => {
      const cropMatch = selectedCrop === 'All' || item.cropName === selectedCrop;
      const districtMatch = selectedDistrict === 'All' || item.district === selectedDistrict;
      return cropMatch && districtMatch;
    });
  }, [selectedCrop, selectedDistrict]);

  return (
    <section id="marketplace" className="border-b border-border bg-background py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-primary">Mandi & Net-Realization Engine</div>
            <h2 className="mt-2 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Compare gross mandi prices against actual transport cost.
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              The highest sticker price rarely yields the highest profit once haulage and transit shrinkage are deducted.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="w-52">
              <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                <SelectTrigger className="bg-card text-xs">
                  <SelectValue placeholder="Filter by crop" />
                </SelectTrigger>
                <SelectContent>
                  {CROPS.map((crop) => (
                    <SelectItem key={crop} value={crop}>
                      {crop}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                <SelectTrigger className="bg-card text-xs">
                  <SelectValue placeholder="District" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Table: Net Realization */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Truck className="h-4 w-4 stroke-[1.5] text-primary" />
                <span>APMC & Institutional Buyer Rates</span>
              </div>
              <span className="font-mono text-xs text-muted-foreground">Updated today · e-NAM ref</span>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs">Market & Commodity</TableHead>
                    <TableHead className="text-right text-xs">Modal (₹/q)</TableHead>
                    <TableHead className="text-right text-xs">Transport</TableHead>
                    <TableHead className="text-right text-xs">Net In-Hand</TableHead>
                    <TableHead className="text-right text-xs">7d Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((row) => {
                    const net = row.modalPricePerQ - row.transportPerQ;
                    return (
                      <TableRow key={row.id}>
                        <TableCell>
                          <div className="font-medium text-foreground">{row.mandi}</div>
                          <div className="text-xs text-muted-foreground">
                            {row.cropName} · {row.distanceKm} km
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm tabular-nums">
                          ₹{row.modalPricePerQ.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums">
                          -₹{row.transportPerQ}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm font-semibold text-primary tabular-nums">
                          ₹{net.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-emerald-700 tabular-nums">
                          {row.change7d}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filteredData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                        No markets match the selected crop and district filter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Chart: 6-Month Modal Trajectory */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <div className="text-xs text-muted-foreground">6-Month Seasonal Trajectory</div>
                <div className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <TrendingUp className="h-4 w-4 stroke-[1.5] text-primary" />
                  <span>Tomato vs Paddy Modal (₹ / Quintal)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 h-64 w-full">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <BarChart data={PRICE_HISTORY} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickLine={false} axisLine={false} fontSize={11} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="tomato" fill="var(--color-tomato)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="paddy" fill="var(--color-paddy)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>

            <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
              Madanapalle Tomato arrivals averaged 420 tonnes/day this week; Tirupati pays ₹300/q more gross, but 115 km haulage reduces net return below Madanapalle.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
