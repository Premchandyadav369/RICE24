import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat') || '13.5503');
  const lon = Number(searchParams.get('lon') || '78.5029');

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m&timezone=Asia%2FKolkata&forecast_days=2`;
    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);

    const data = await res.json();
    const h = data.hourly || {};
    const times: string[] = Array.isArray(h.time) ? h.time : [];

    const slots = times.slice(0, 24).map((t, i) => {
      const temp = Number(h.temperature_2m?.[i] ?? 26);
      const hum = Number(h.relative_humidity_2m?.[i] ?? 60);
      const rainProb = Number(h.precipitation_probability?.[i] ?? 10);
      const wind = Number(h.wind_speed_10m?.[i] ?? 8);

      let status: 'optimal' | 'caution' | 'avoid' = 'optimal';
      let reason = 'Low drift & zero wash-off risk';
      if (rainProb >= 40 || wind >= 18) {
        status = 'avoid';
        reason = rainProb >= 40 ? `Rain risk (${rainProb}%)` : `High wind (${wind} km/h)`;
      } else if (rainProb >= 20 || wind >= 12 || temp >= 34) {
        status = 'caution';
        reason = temp >= 34 ? 'High evaporation' : 'Moderate wind/rain';
      }

      return {
        time: t.slice(11, 16),
        tempC: Math.round(temp),
        humidityPct: Math.round(hum),
        rainProbPct: Math.round(rainProb),
        windKmh: Number(wind.toFixed(1)),
        status,
        reason,
      };
    });

    return NextResponse.json({
      status: 'live',
      source: 'Open-Meteo Hourly (No Key)',
      lat,
      lon,
      slots,
    });
  } catch (err) {
    const fallbackSlots = Array.from({ length: 12 }, (_, idx) => {
      const hour = (idx * 2).toString().padStart(2, '0') + ':00';
      const isMorning = idx >= 3 && idx <= 5;
      return {
        time: hour,
        tempC: isMorning ? 24 : 30,
        humidityPct: isMorning ? 64 : 52,
        rainProbPct: idx > 8 ? 35 : 10,
        windKmh: isMorning ? 7.2 : 13.5,
        status: isMorning ? 'optimal' : idx > 8 ? 'caution' : 'optimal',
        reason: isMorning ? 'Ideal spray & solar-pump window' : 'Monitor wind drift',
      };
    });

    return NextResponse.json({
      status: 'fallback',
      source: 'Baseline Hourly Model',
      error: err instanceof Error ? err.message : 'Offline',
      lat,
      lon,
      slots: fallbackSlots,
    });
  }
}
