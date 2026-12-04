'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { CloudRain, Upload, Warehouse, CheckCircle2, ShieldAlert, RefreshCw } from 'lucide-react';
import type { SharedPlotContext } from '@/types/rice-context';
import AnimatedWeatherDashboard from './animated-weather-dashboard';

interface SpraySlot {
  time: string;
  tempC: number;
  humidityPct: number;
  rainProbPct: number;
  windKmh: number;
  status: 'optimal' | 'caution' | 'avoid';
  reason: string;
}

const DISTRICTS = [
  { name: 'Madanapalle / Chittoor', lat: 13.5503, lon: 78.5029 },
  { name: 'Guntur, AP', lat: 16.3067, lon: 80.4365 },
  { name: 'Nashik, MH', lat: 19.9975, lon: 73.7898 },
  { name: 'Ludhiana, PB', lat: 30.901, lon: 75.8573 },
  { name: 'Indore, MP', lat: 22.7196, lon: 75.8577 },
];

const LEAF_DIAGNOSES: Record<
  string,
  { pathogen: string; biological: string; organic: string; threshold: string }
> = {
  'tomato-spots': {
    pathogen: 'Alternaria solani (Early Blight)',
    biological: 'Foliar spray Bacillus subtilis or Trichoderma viride (5 g/L) at 10-day intervals.',
    organic: 'Copper oxychloride (2.5 g/L) or Neem oil 1500 ppm (3 ml/L) on lower canopy.',
    threshold: 'Escalate to Azoxystrobin (1 ml/L) only if >15% lower foliage is necrotic.',
  },
  'paddy-blast': {
    pathogen: 'Magnaporthe oryzae (Leaf Blast)',
    biological: 'Pseudomonas fluorescens (10 g/L) foliar + root-zone application.',
    organic: 'Rice hull silica ash + Panchagavya 3% to strengthen leaf epidermis.',
    threshold: 'Tricyclazole 75% WP (0.6 g/L) if lesions approach panicle neck.',
  },
  'chilli-curl': {
    pathogen: 'Scirtothrips dorsalis / Mite Complex',
    biological: 'Release Amblyseius swirskii mites or spray Lecanicillium lecanii (5 g/L).',
    organic: 'Neem Seed Kernel Extract (NSKE 5%) alternating with Pongamia oil.',
    threshold: 'Spinosad 45% SC (0.3 ml/L) if >2 thrips per terminal shoot.',
  },
};

const COLD_ROOMS = [
  { id: 'cr1', name: 'Madanapalle Solar Cold Room', temp: '4°C–8°C', freeMt: 1250, rate: 55 },
  { id: 'cr2', name: 'Guntur Spice Cold Depot', temp: '2°C–6°C', freeMt: 4200, rate: 62 },
  { id: 'cr3', name: 'Nashik Onion Ventilated Silo', temp: 'Ambient Dry', freeMt: 3800, rate: 32 },
  { id: 'cr4', name: 'Palamaner Agri Warehouse', temp: 'WDRA Dry', freeMt: 2900, rate: 28 },
];

export default function FieldOpsSuite({ sharedPlot }: { sharedPlot?: SharedPlotContext }) {
  const [districtIdx, setDistrictIdx] = useState('0');
  const [slots, setSlots] = useState<SpraySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [googleWeather, setGoogleWeather] = useState<{
    current?: {
      condition: string;
      tempC: number;
      dewPointC: number;
      relativeHumidity: number;
      uvIndex: number;
      windKmh: number;
      windGustKmh: number;
      rainProbPct: number;
      vpdKpa: number;
      dewSpreadC: number;
    };
    forecast5d?: {
      date: string;
      condition: string;
      tempMaxC: number;
      tempMinC: number;
      rainProbPct: number;
      rainMm: number;
      gddBase10: number;
    }[];
  } | null>(null);

  const [leafPreview, setLeafPreview] = useState<string | null>(null);
  const [leafType, setLeafType] = useState('tomato-spots');
  const [aiLeafDiag, setAiLeafDiag] = useState<{
    pathogen: string;
    biological: string;
    organic: string;
    threshold: string;
    model?: string;
  } | null>(null);
  const [analyzingLeaf, setAnalyzingLeaf] = useState(false);

  const [selectedColdRoom, setSelectedColdRoom] = useState(COLD_ROOMS[0].id);
  const [bookingQuintals, setBookingQuintals] = useState(30);
  const [bookingReceipt, setBookingReceipt] = useState<string | null>(null);
  const { toast } = useToast();

  const loadSprayWindow = async (lat: number, lon: number) => {
    setLoadingSlots(true);
    try {
      const [sprayRes, gWeatherRes] = await Promise.all([
        fetch(`/api/spray-window?lat=${lat}&lon=${lon}`),
        fetch(`/api/google-maps/weather?lat=${lat}&lon=${lon}`),
      ]);
      const data = await sprayRes.json();
      if (Array.isArray(data.slots)) setSlots(data.slots.slice(0, 12));
      if (gWeatherRes.ok) {
        const gw = await gWeatherRes.json();
        if (gw?.current) setGoogleWeather(gw);
      }
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (sharedPlot) {
      loadSprayWindow(sharedPlot.lat, sharedPlot.lon);
    } else {
      const d = DISTRICTS[Number(districtIdx)] || DISTRICTS[0];
      loadSprayWindow(d.lat, d.lon);
    }
  }, [districtIdx, sharedPlot?.lat, sharedPlot?.lon]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result);
      setLeafPreview(base64);
      setAnalyzingLeaf(true);
      try {
        const res = await fetch('/api/leaf-diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64,
            crop: sharedPlot?.crop || 'Tomato',
            symptomKey: leafType,
          }),
        });
        const data = await res.json();
        if (data.diagnosis) {
          setAiLeafDiag({ ...data.diagnosis, model: data.model });
        }
      } finally {
        setAnalyzingLeaf(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBookColdStorage = async () => {
    const room = COLD_ROOMS.find((r) => r.id === selectedColdRoom) ?? COLD_ROOMS[0];
    let token = `RICE-ST-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const res = await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'cold-storage',
          name: sharedPlot?.hubName || 'Palamaner Farmer',
          phone: '9030822369',
          district: sharedPlot?.hubName || 'Palamaner, Chittoor',
          details: `${bookingQuintals} q at ${room.name} (₹${bookingQuintals * room.rate}/mo)`,
        }),
      });
      const data = await res.json();
      if (data.ok && data.referenceId) token = data.referenceId;
    } catch {
      // keep local token
    }

    const receipt = `${token} · ${bookingQuintals} q reserved at ${room.name} (₹${bookingQuintals * room.rate}/mo)`;
    setBookingReceipt(receipt);
    try {
      localStorage.setItem('rice_storage_booking_v1', receipt);
    } catch {}
    toast({
      title: 'Cold Storage Slot Reserved',
      description: `Reference ${token} issued for ${bookingQuintals} quintals at ${room.name}.`,
    });
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('rice_storage_booking_v1');
      if (saved) setBookingReceipt(saved);
    } catch {}
  }, []);

  const diag = aiLeafDiag ?? LEAF_DIAGNOSES[leafType] ?? LEAF_DIAGNOSES['tomato-spots'];

  return (
    <div className="space-y-6 bg-white p-5 sm:p-6">
      <AnimatedWeatherDashboard compact />

      {/* Live Google Maps Weather API + Agronomic VPD / Dew-Point Telemetry */}
      {googleWeather?.current && (
        <div className="rounded-xl border border-emerald-200 bg-[#FAF8F2] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/60 pb-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0A3B1E]">
              <span>Google Maps Weather API · Live Microclimate</span>
              <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] text-slate-700">
                {googleWeather.current.condition}
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-emerald-900">
              {googleWeather.current.dewSpreadC <= 3.5 || googleWeather.current.relativeHumidity >= 82
                ? 'High Blight Dew Risk'
                : googleWeather.current.vpdKpa > 1.6
                  ? 'High VPD · Drip Recommended'
                  : 'Optimal Transpiration Window'}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-6">
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Temp / Feels</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {googleWeather.current.tempC}°C
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Humidity</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {googleWeather.current.relativeHumidity}%
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Dew Pt / Spread</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {googleWeather.current.dewPointC}°C ({googleWeather.current.dewSpreadC}°)
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Canopy VPD</div>
              <div className="font-mono text-sm font-semibold text-sky-800 tabular-nums">
                {googleWeather.current.vpdKpa} kPa
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Wind / Gust</div>
              <div className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {googleWeather.current.windKmh} / {googleWeather.current.windGustKmh} km/h
              </div>
            </div>
            <div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">UV / Rain Prob</div>
              <div className="font-mono text-sm font-semibold text-amber-800 tabular-nums">
                UV {googleWeather.current.uvIndex} · {googleWeather.current.rainProbPct}%
              </div>
            </div>
          </div>

          {Array.isArray(googleWeather.forecast5d) && googleWeather.forecast5d.length > 0 && (
            <div className="mt-3 grid gap-2 border-t border-amber-200/60 pt-3 sm:grid-cols-5">
              {googleWeather.forecast5d.map((d) => (
                <div key={d.date} className="rounded-lg border border-slate-200 bg-white p-2 text-[11px] tabular-nums">
                  <div className="font-mono text-[10px] font-semibold text-slate-500">{d.date.slice(5)}</div>
                  <div className="truncate font-semibold text-slate-900">{d.condition}</div>
                  <div className="mt-0.5 font-mono text-slate-700">
                    {d.tempMinC}°–{d.tempMaxC}°C · {d.rainMm}mm
                  </div>
                  <div className="font-mono text-[10px] text-emerald-700">GDD +{d.gddBase10}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 1. 24-Hour Spray & Irrigation Weather Window */}
      <div className="rounded-xl border border-slate-200 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <CloudRain className="h-4 w-4" />
              <span>Live Open-Meteo Spray &amp; Solar-Pump Window</span>
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">
              Hourly drift, rain-wash, and evaporation safety
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {sharedPlot && (
              <span className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-900">
                Synced: {sharedPlot.hubName}
              </span>
            )}
            <Select
              value={districtIdx}
              onValueChange={(v) => {
                setDistrictIdx(v);
                const d = DISTRICTS[Number(v)] || DISTRICTS[0];
                loadSprayWindow(d.lat, d.lon);
              }}
            >
              <SelectTrigger className="w-48 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DISTRICTS.map((d, i) => (
                  <SelectItem key={d.name} value={String(i)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const d = DISTRICTS[Number(districtIdx)] || DISTRICTS[0];
                loadSprayWindow(sharedPlot?.lat ?? d.lat, sharedPlot?.lon ?? d.lon);
              }}
              disabled={loadingSlots}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingSlots ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-12">
          {slots.map((s) => {
            const badge =
              s.status === 'optimal'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : s.status === 'caution'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-rose-200 bg-rose-50 text-rose-900';
            return (
              <div key={s.time} className={`rounded-lg border p-2 text-center ${badge}`} title={s.reason}>
                <div className="font-mono text-[11px] font-semibold">{s.time}</div>
                <div className="mt-1 font-mono text-xs">{s.tempC}°C</div>
                <div className="text-[10px] opacity-80">{s.windKmh} km/h</div>
                <div className="mt-1 text-[10px] font-semibold uppercase">{s.status}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Leaf Disease Triage + 3. Cold Storage Booking */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Leaf Triage */}
        <div className="rounded-xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-[#0F5132]">Leaf &amp; Crop Visual Triage (s4ag IPM)</div>
          <h3 className="mt-1 text-base font-semibold text-slate-900">Upload field photo &amp; inspect protocol</h3>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className="flex h-28 w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500 hover:bg-slate-100 sm:w-40 shrink-0 overflow-hidden">
              {leafPreview ? (
                <img src={leafPreview} alt="Uploaded leaf" className="h-full w-full object-cover" />
              ) : (
                <>
                  <Upload className="mb-1.5 h-5 w-5 text-slate-400" />
                  <span>Upload leaf photo</span>
                </>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            <div className="flex-1 space-y-2.5 text-xs">
              <Select value={leafType} onValueChange={setLeafType}>
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tomato-spots">Tomato — Concentric brown spots</SelectItem>
                  <SelectItem value="paddy-blast">Paddy — Diamond grey leaf lesions</SelectItem>
                  <SelectItem value="chilli-curl">Chilli — Upward curl &amp; silvery streaks</SelectItem>
                </SelectContent>
              </Select>
              <div className="rounded-lg bg-slate-50 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{analyzingLeaf ? 'Analyzing with Gemma 4 31B...' : diag.pathogen}</span>
                  {aiLeafDiag?.model && (
                    <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] text-sky-800">
                      {aiLeafDiag.model}
                    </span>
                  )}
                </div>
                <div className="text-slate-600"><strong>Biological:</strong> {diag.biological}</div>
                <div className="text-slate-600"><strong>Organic:</strong> {diag.organic}</div>
                <div className="flex items-start gap-1 text-amber-800">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{diag.threshold}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cold Storage Slot Booking */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F5132]">
              <Warehouse className="h-4 w-4" />
              <span>Micro-Warehouse &amp; Cold Storage Booking</span>
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">Lock capacity before harvest</h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <span className="text-[11px] text-slate-500">Select Facility</span>
                <Select value={selectedColdRoom} onValueChange={setSelectedColdRoom}>
                  <SelectTrigger className="mt-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COLD_ROOMS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name} ({r.freeMt} MT free)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <span className="text-[11px] text-slate-500">Lot Size (Quintals)</span>
                <Input
                  type="number"
                  min={5}
                  max={500}
                  value={bookingQuintals}
                  onChange={(e) => setBookingQuintals(Number(e.target.value) || 0)}
                  className="mt-1 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {bookingReceipt && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                <span className="font-mono">{bookingReceipt}</span>
              </div>
            )}
            <Button
              type="button"
              onClick={handleBookColdStorage}
              className="w-full rounded-lg bg-[#0F5132] text-xs font-medium text-white hover:bg-[#0B3D26]"
            >
              Reserve Cold-Room Slot
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
