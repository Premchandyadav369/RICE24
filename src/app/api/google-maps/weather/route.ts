import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';

export const dynamic = 'force-dynamic';

async function fetchOpenWeatherFallback(lat: number, lon: number) {
  const owmKey = getEnvKey('OPENWEATHER_API_KEY');
  if (owmKey) {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`,
        { signal: AbortSignal.timeout(7000) }
      );
      if (res.ok) {
        const cur = await res.json();
        const t = Number(cur?.main?.temp ?? 27);
        const rh = Number(cur?.main?.humidity ?? 62);
        const svp = 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
        const vpdKpa = Number((svp * (1 - rh / 100)).toFixed(2));
        return {
          status: 'live-openweather-fallback',
          provider: 'OpenWeatherMap Fallback',
          lat,
          lon,
          current: {
            condition: cur?.weather?.[0]?.description || cur?.weather?.[0]?.main || 'Clear',
            tempC: Number(t.toFixed(1)),
            feelsLikeC: Number((cur?.main?.feels_like ?? t).toFixed(1)),
            dewPointC: Number((t - (100 - rh) / 5).toFixed(1)),
            relativeHumidity: rh,
            uvIndex: 5,
            cloudCoverPct: Number(cur?.clouds?.all ?? 20),
            windKmh: Number((Number(cur?.wind?.speed ?? 2.5) * 3.6).toFixed(1)),
            windGustKmh: Number((Number(cur?.wind?.gust ?? 4) * 3.6).toFixed(1)),
            rainProbPct: Number(cur?.clouds?.all ?? 20),
            vpdKpa,
            dewSpreadC: Number(((100 - rh) / 5).toFixed(1)),
          },
          totalRain5dMm: 0,
          forecast5d: [],
        };
      }
    } catch {
      // fall through to Open-Meteo
    }
  }

  try {
    const omUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,cloud_cover,wind_speed_10m` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,uv_index_max` +
      `&forecast_days=5&timezone=Asia%2FKolkata`;
    const omRes = await fetch(omUrl, { signal: AbortSignal.timeout(7000) });
    if (!omRes.ok) return null;
    const om = await omRes.json();
    const c = om?.current || {};
    const d = om?.daily || {};
    const t = Number(c.temperature_2m ?? 27);
    const rh = Number(c.relative_humidity_2m ?? 64);
    const svp = 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
    const vpdKpa = Number((svp * (1 - rh / 100)).toFixed(2));
    const windKmh = Number(Number(c.wind_speed_10m ?? 9).toFixed(1));
    const forecast5d = (d.time || []).slice(0, 5).map((date: string, i: number) => {
      const tMax = Number(d.temperature_2m_max?.[i] ?? t + 4);
      const tMin = Number(d.temperature_2m_min?.[i] ?? t - 4);
      const rainMm = Number((d.precipitation_sum?.[i] ?? 0).toFixed(1));
      return {
        date,
        condition: rainMm >= 3 ? 'Rain showers' : 'Clear / Fair',
        tempMaxC: Number(tMax.toFixed(1)),
        tempMinC: Number(tMin.toFixed(1)),
        rainProbPct: Number(d.precipitation_probability_max?.[i] ?? 15),
        rainMm,
        windKmh: Number((d.wind_speed_10m_max?.[i] ?? windKmh).toFixed(1)),
        uvIndex: Number(d.uv_index_max?.[i] ?? 6),
        humidityPct: rh,
        gddBase10: Math.max(0, Number(((tMax + tMin) / 2 - 10).toFixed(1))),
      };
    });
    const totalRain5dMm = Number(
      forecast5d.reduce((sum: number, x: { rainMm: number }) => sum + x.rainMm, 0).toFixed(1)
    );
    return {
      status: 'live-openmeteo-fallback',
      provider: 'Open-Meteo Agricultural Fallback',
      lat,
      lon,
      current: {
        condition: forecast5d[0]?.condition || 'Clear',
        tempC: Number(t.toFixed(1)),
        feelsLikeC: Number((c.apparent_temperature ?? t).toFixed(1)),
        dewPointC: Number((t - (100 - rh) / 5).toFixed(1)),
        relativeHumidity: rh,
        uvIndex: forecast5d[0]?.uvIndex ?? 6,
        cloudCoverPct: Number(c.cloud_cover ?? 20),
        windKmh,
        windGustKmh: Number((windKmh * 1.35).toFixed(1)),
        rainProbPct: forecast5d[0]?.rainProbPct ?? 15,
        vpdKpa,
        dewSpreadC: Number(((100 - rh) / 5).toFixed(1)),
      },
      totalRain5dMm,
      forecast5d,
    };
  } catch {
    return null;
  }
}

/**
 * Server-side proxy for Google Maps Platform Weather API with automatic OpenWeatherMap fallback.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat') || '13.2008');
  const lon = Number(searchParams.get('lon') || '78.7458');
  const demoKey = (req.headers.get('x-demo-maps-key') || '').trim();

  const apiKey =
    getEnvKey('GOOGLE_MAPS_API_KEY') ||
    getEnvKey('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY') ||
    demoKey;

  if (!apiKey) {
    const fb = await fetchOpenWeatherFallback(lat, lon);
    if (fb) return NextResponse.json(fb);
    return NextResponse.json({ error: 'Weather API key is not configured.' }, { status: 400 });
  }

  try {
    const curUrl = new URL('https://weather.googleapis.com/v1/currentConditions:lookup');
    curUrl.searchParams.set('key', apiKey);
    curUrl.searchParams.set('location.latitude', String(lat));
    curUrl.searchParams.set('location.longitude', String(lon));

    const fcUrl = new URL('https://weather.googleapis.com/v1/forecast/days:lookup');
    fcUrl.searchParams.set('key', apiKey);
    fcUrl.searchParams.set('location.latitude', String(lat));
    fcUrl.searchParams.set('location.longitude', String(lon));
    fcUrl.searchParams.set('days', '5');
    fcUrl.searchParams.set('pageSize', '5');

    const headers = { 'X-Goog-Maps-Solution-ID': 'gmp_git_agentskills_v1' };

    const [curRes, fcRes] = await Promise.all([
      fetch(curUrl.toString(), { headers, signal: AbortSignal.timeout(9000) }),
      fetch(fcUrl.toString(), { headers, signal: AbortSignal.timeout(9000) }),
    ]);

    if (!curRes.ok) {
      const fb = await fetchOpenWeatherFallback(lat, lon);
      if (fb) return NextResponse.json(fb);
      const errBody = await curRes.text();
      return NextResponse.json(
        { error: `Google Weather API ${curRes.status}`, details: errBody },
        { status: curRes.status }
      );
    }

    const cur = await curRes.json();
    const fc = fcRes.ok ? await fcRes.json() : { forecastDays: [] };

    const tempC = Number(cur?.temperature?.degrees ?? 27);
    const rh = Number(cur?.relativeHumidity ?? 62);
    const dewPointC = Number(cur?.dewPoint?.degrees ?? 19);
    const svp = 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
    const vpdKpa = Number((svp * (1 - rh / 100)).toFixed(2));
    const dewSpreadC = Number((tempC - dewPointC).toFixed(1));

    const days = Array.isArray(fc?.forecastDays)
      ? fc.forecastDays.map((d: any) => {
          const tMax = Number(d?.maxTemperature?.degrees ?? 28);
          const tMin = Number(d?.minTemperature?.degrees ?? 19);
          const gdd10 = Math.max(0, Number(((tMax + tMin) / 2 - 10).toFixed(1)));
          return {
            date: `${d?.displayDate?.year}-${String(d?.displayDate?.month).padStart(2, '0')}-${String(
              d?.displayDate?.day
            ).padStart(2, '0')}`,
            condition: d?.daytimeForecast?.weatherCondition?.description?.text || 'Clear',
            tempMaxC: Number(tMax.toFixed(1)),
            tempMinC: Number(tMin.toFixed(1)),
            rainProbPct: Number(d?.daytimeForecast?.precipitation?.probability?.percent ?? 0),
            rainMm: Number(d?.daytimeForecast?.precipitation?.qpf?.quantity ?? 0),
            windKmh: Number(d?.daytimeForecast?.wind?.speed?.value ?? 0),
            uvIndex: Number(d?.daytimeForecast?.uvIndex ?? 0),
            humidityPct: Number(d?.daytimeForecast?.relativeHumidity ?? rh),
            gddBase10: gdd10,
          };
        })
      : [];

    const totalRain5dMm = Number(
      days.reduce((sum: number, x: { rainMm: number }) => sum + x.rainMm, 0).toFixed(1)
    );

    return NextResponse.json({
      status: 'live-google-weather',
      provider: 'Google Maps Platform Weather API',
      lat,
      lon,
      current: {
        condition: cur?.weatherCondition?.description?.text || 'Clear',
        tempC: Number(tempC.toFixed(1)),
        feelsLikeC: Number(cur?.feelsLikeTemperature?.degrees ?? tempC),
        dewPointC: Number(dewPointC.toFixed(1)),
        relativeHumidity: rh,
        uvIndex: Number(cur?.uvIndex ?? 0),
        cloudCoverPct: Number(cur?.cloudCover ?? 0),
        windKmh: Number(cur?.wind?.speed?.value ?? 0),
        windGustKmh: Number(cur?.wind?.gust?.value ?? 0),
        rainProbPct: Number(cur?.precipitation?.probability?.percent ?? 0),
        vpdKpa,
        dewSpreadC,
      },
      totalRain5dMm,
      forecast5d: days,
    });
  } catch (err) {
    const fb = await fetchOpenWeatherFallback(lat, lon);
    if (fb) return NextResponse.json(fb);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unexpected Weather API error' },
      { status: 500 }
    );
  }
}
