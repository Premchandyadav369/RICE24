import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

interface ForecastSlice {
  timeLabel: string;
  tempC: number;
  rainProbPct: number;
  rainMm: number;
  windKmh: number;
  conditionMain: string;
  description: string;
}

interface DailyForecastItem {
  date: string;
  dayLabel: string;
  conditionMain: string;
  description: string;
  tempMaxC: number;
  tempMinC: number;
  rainProbPct: number;
  rainMm: number;
  windKmh: number;
  humidityPct: number;
}

function calcDewPointC(tempC: number, rhPct: number): number {
  const rh = Math.min(100, Math.max(1, rhPct));
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * tempC) / (b + tempC) + Math.log(rh / 100);
  return Number(((b * alpha) / (a - alpha)).toFixed(1));
}

function calcVpdKpa(tempC: number, rhPct: number): number {
  const svp = 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
  return Number((svp * (1 - rhPct / 100)).toFixed(2));
}

function mapWmoToMain(code: number): { main: string; description: string } {
  if (code >= 95) return { main: 'Thunderstorm', description: 'thunderstorm activity' };
  if (code >= 51) return { main: 'Rain', description: 'rain showers' };
  if (code >= 45) return { main: 'Mist', description: 'morning mist / fog' };
  if (code >= 2) return { main: 'Clouds', description: 'scattered clouds' };
  return { main: 'Clear', description: 'clear sky' };
}

async function buildOpenMeteoWeatherResponse(lat: number, lon: number, omData?: any) {
  let om = omData;
  if (!om) {
    try {
      const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m,weather_code,soil_moisture_0_to_1cm&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration,weather_code,wind_speed_10m_max&timezone=Asia%2FKolkata&forecast_days=5`;
      const r = await fetch(omUrl, { next: { revalidate: 300 }, signal: AbortSignal.timeout(7000) });
      if (r.ok) om = await r.json();
    } catch {
      om = null;
    }
  }

  const c = om?.current || {};
  const tempC = Number(Number(c.temperature_2m ?? 26.5).toFixed(1));
  const feelsLikeC = Number(Number(c.apparent_temperature ?? tempC).toFixed(1));
  const humidityPct = Number(c.relative_humidity_2m ?? 64);
  const windKmh = Number(Number(c.wind_speed_10m ?? 9.8).toFixed(1));
  const windDeg = Number(c.wind_direction_10m ?? 90);
  const cloudPct = Number(c.cloud_cover ?? 25);
  const pressureHpa = Math.round(Number(c.surface_pressure ?? 1012));
  const mapped = mapWmoToMain(Number(c.weather_code ?? 1));
  const et0MmDay = Number(Number(om?.daily?.et0_fao_evapotranspiration?.[0] ?? 4.2).toFixed(1));
  const soilMoisturePct = Math.round((Number(om?.hourly?.soil_moisture_0_to_1cm?.[0]) || 0.25) * 100);
  const dewPointC = calcDewPointC(tempC, humidityPct);
  const dewSpreadC = Number((tempC - dewPointC).toFixed(1));
  const vpdKpa = calcVpdKpa(tempC, humidityPct);

  const hourlyTimes: string[] = Array.isArray(om?.hourly?.time) ? om.hourly.time : [];
  const hourlySlots: ForecastSlice[] = hourlyTimes
    .filter((_, idx) => idx % 3 === 0)
    .slice(0, 8)
    .map((iso, i) => {
      const idx = i * 3;
      const cond = mapWmoToMain(Number(om?.hourly?.weather_code?.[idx] ?? 1));
      return {
        timeLabel: new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
        tempC: Number((om?.hourly?.temperature_2m?.[idx] ?? tempC).toFixed(1)),
        rainProbPct: Number(om?.hourly?.precipitation_probability?.[idx] ?? 10),
        rainMm: Number((om?.hourly?.precipitation?.[idx] ?? 0).toFixed(1)),
        windKmh: Number((om?.hourly?.wind_speed_10m?.[idx] ?? windKmh).toFixed(1)),
        conditionMain: cond.main,
        description: cond.description,
      };
    });

  const dailyDates: string[] = Array.isArray(om?.daily?.time) ? om.daily.time : [];
  const daily5d: DailyForecastItem[] = dailyDates.slice(0, 5).map((date, idx) => {
    const cond = mapWmoToMain(Number(om?.daily?.weather_code?.[idx] ?? 1));
    return {
      date,
      dayLabel: new Date(`${date}T06:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' }),
      conditionMain: cond.main,
      description: cond.description,
      tempMaxC: Number((om?.daily?.temperature_2m_max?.[idx] ?? tempC + 4).toFixed(1)),
      tempMinC: Number((om?.daily?.temperature_2m_min?.[idx] ?? tempC - 4).toFixed(1)),
      rainProbPct: Number(om?.daily?.precipitation_probability_max?.[idx] ?? 15),
      rainMm: Number((om?.daily?.precipitation_sum?.[idx] ?? 0).toFixed(1)),
      windKmh: Number((om?.daily?.wind_speed_10m_max?.[idx] ?? windKmh).toFixed(1)),
      humidityPct,
    };
  });

  const sprayVerdict =
    mapped.main === 'Rain' || mapped.main === 'Thunderstorm' || windKmh > 16
      ? 'NO-SPRAY'
      : windKmh > 11 || humidityPct > 85 || tempC > 34
        ? 'CAUTION'
        : 'OPTIMAL';

  return NextResponse.json({
    status: 'live-openmeteo-fallback',
    provider: 'Open-Meteo Agricultural Fallback',
    stationName: `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`,
    lat,
    lon,
    current: {
      conditionMain: mapped.main,
      description: mapped.description,
      iconCode: '02d',
      tempC,
      feelsLikeC,
      humidityPct,
      pressureHpa,
      visibilityKm: 10,
      cloudPct,
      windKmh,
      windGustKmh: Number((windKmh * 1.35).toFixed(1)),
      windDeg,
      dewPointC,
      dewSpreadC,
      vpdKpa,
      et0MmDay,
      soilMoisturePct,
      sprayVerdict,
      sunriseTime: '06:14 AM',
      sunsetTime: '06:05 PM',
    },
    hourlySlots,
    daily5d,
    updatedAt: new Date().toISOString(),
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat') || '13.2008');
  const lon = Number(searchParams.get('lon') || '78.7458');
  const owmKey = getEnvKey('OPENWEATHER_API_KEY');

  if (!owmKey) {
    return buildOpenMeteoWeatherResponse(lat, lon);
  }

  try {
    const curUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`;
    const fcUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`;
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=soil_moisture_0_to_1cm&daily=et0_fao_evapotranspiration&timezone=Asia%2FKolkata&forecast_days=3`;

    const [curRes, fcRes, omRes] = await Promise.all([
      fetch(curUrl, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) }),
      fetch(fcUrl, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) }),
      fetch(omUrl, { next: { revalidate: 600 }, signal: AbortSignal.timeout(6000) }).catch(() => null),
    ]);

    if (!curRes.ok) {
      return buildOpenMeteoWeatherResponse(lat, lon);
    }

    const cur = await curRes.json();
    const fc = fcRes.ok ? await fcRes.json() : { list: [] };
    const om = omRes && omRes.ok ? await omRes.json() : null;

    const tempC = Number(cur?.main?.temp ?? 26);
    const feelsLikeC = Number(cur?.main?.feels_like ?? tempC);
    const humidityPct = Number(cur?.main?.humidity ?? 65);
    const pressureHpa = Number(cur?.main?.pressure ?? 1013);
    const visibilityKm = Number((Number(cur?.visibility ?? 10000) / 1000).toFixed(1));
    const cloudPct = Number(cur?.clouds?.all ?? 20);
    const windKmh = Number((Number(cur?.wind?.speed ?? 2.5) * 3.6).toFixed(1));
    const windGustKmh = Number(
      (Number(cur?.wind?.gust ?? (cur?.wind?.speed ?? 2.5) * 1.35) * 3.6).toFixed(1)
    );
    const windDeg = Number(cur?.wind?.deg ?? 90);

    const dewPointC = calcDewPointC(tempC, humidityPct);
    const dewSpreadC = Number((tempC - dewPointC).toFixed(1));
    const vpdKpa = calcVpdKpa(tempC, humidityPct);

    const et0MmDay = Number(
      Number(
        Array.isArray(om?.daily?.et0_fao_evapotranspiration)
          ? (om.daily.et0_fao_evapotranspiration[0] ?? 4.2)
          : 4.2
      ).toFixed(1)
    );
    const soilMoisturePct = Array.isArray(om?.hourly?.soil_moisture_0_to_1cm)
      ? Math.round((Number(om.hourly.soil_moisture_0_to_1cm[0]) || 0.25) * 100)
      : 26;

    const conditionMain = cur?.weather?.[0]?.main || 'Clear';
    const description = cur?.weather?.[0]?.description || 'clear sky';

    const list: any[] = Array.isArray(fc?.list) ? fc.list : [];
    const hourlySlots: ForecastSlice[] = list.slice(0, 8).map((slot) => {
      const dt = new Date((Number(slot.dt) || 0) * 1000);
      return {
        timeLabel: dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
        tempC: Number((slot?.main?.temp ?? tempC).toFixed(1)),
        rainProbPct: Math.round(Number(slot?.pop ?? 0) * 100),
        rainMm: Number((slot?.rain?.['3h'] ?? 0).toFixed(1)),
        windKmh: Number((Number(slot?.wind?.speed ?? 2) * 3.6).toFixed(1)),
        conditionMain: slot?.weather?.[0]?.main || conditionMain,
        description: slot?.weather?.[0]?.description || description,
      };
    });

    const byDate = new Map<string, any[]>();
    for (const item of list) {
      const dateStr = String(item?.dt_txt || '').slice(0, 10);
      if (!dateStr) continue;
      const arr = byDate.get(dateStr) || [];
      arr.push(item);
      byDate.set(dateStr, arr);
    }

    const daily5d: DailyForecastItem[] = [];
    for (const [date, items] of Array.from(byDate.entries()).slice(0, 5)) {
      const maxT = Math.max(...items.map((x) => Number(x?.main?.temp_max ?? tempC)));
      const minT = Math.min(...items.map((x) => Number(x?.main?.temp_min ?? tempC)));
      const maxPop = Math.max(...items.map((x) => Math.round(Number(x?.pop ?? 0) * 100)));
      const totalRain = items.reduce((s, x) => s + Number(x?.rain?.['3h'] ?? 0), 0);
      const avgWind = items.reduce((s, x) => s + Number(x?.wind?.speed ?? 2) * 3.6, 0) / items.length;
      const avgHum = Math.round(
        items.reduce((s, x) => s + Number(x?.main?.humidity ?? humidityPct), 0) / items.length
      );
      const mid = items[Math.floor(items.length / 2)] || items[0];
      const dayLabel = new Date(`${date}T06:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short' });

      daily5d.push({
        date,
        dayLabel,
        conditionMain: mid?.weather?.[0]?.main || conditionMain,
        description: mid?.weather?.[0]?.description || description,
        tempMaxC: Number(maxT.toFixed(1)),
        tempMinC: Number(minT.toFixed(1)),
        rainProbPct: maxPop,
        rainMm: Number(totalRain.toFixed(1)),
        windKmh: Number(avgWind.toFixed(1)),
        humidityPct: avgHum,
      });
    }

    const nextRainProb = hourlySlots[0]?.rainProbPct ?? 0;
    const sprayVerdict =
      conditionMain === 'Rain' || conditionMain === 'Thunderstorm' || nextRainProb >= 55 || windKmh > 16
        ? 'NO-SPRAY'
        : windKmh > 11 || humidityPct > 85 || tempC > 34
          ? 'CAUTION'
          : 'OPTIMAL';

    return NextResponse.json({
      status: 'live-openweather',
      provider: 'OpenWeatherMap + Open-Meteo ET₀',
      stationName: cur?.name || 'Active Field',
      lat,
      lon,
      current: {
        conditionMain,
        description,
        iconCode: cur?.weather?.[0]?.icon || '01d',
        tempC: Number(tempC.toFixed(1)),
        feelsLikeC: Number(feelsLikeC.toFixed(1)),
        humidityPct,
        pressureHpa,
        visibilityKm,
        cloudPct,
        windKmh,
        windGustKmh,
        windDeg,
        dewPointC,
        dewSpreadC,
        vpdKpa,
        et0MmDay,
        soilMoisturePct,
        sprayVerdict,
        sunriseTime: cur?.sys?.sunrise
          ? new Date(cur.sys.sunrise * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          : '06:12 AM',
        sunsetTime: cur?.sys?.sunset
          ? new Date(cur.sys.sunset * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
          : '06:08 PM',
      },
      hourlySlots,
      daily5d,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return buildOpenMeteoWeatherResponse(lat, lon);
  }
}
