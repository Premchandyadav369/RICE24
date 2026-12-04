import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Server-side proxy for Google Maps Platform Weather API (currentConditions + 5-day forecast).
 * Docs: https://developers.google.com/maps/documentation/weather/current-conditions?utm_campaign=gmp_git_agentskills_v1
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat') || '13.2008');
  const lon = Number(searchParams.get('lon') || '78.7458');
  const demoKey = req.headers.get('x-demo-maps-key') || '';

  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    demoKey;

  if (!apiKey) {
    // Seamless OpenWeather fallback when Google Maps key is absent
    const owmKey = process.env.OPENWEATHER_API_KEY || '';
    if (owmKey) {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owmKey)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        if (res.ok) {
          const cur = await res.json();
          const t = Number(cur?.main?.temp ?? 27);
          const rh = Number(cur?.main?.humidity ?? 62);
          const svp = 0.6108 * Math.exp((17.27 * t) / (t + 237.3));
          const vpdKpa = Number((svp * (1 - rh / 100)).toFixed(2));
          return NextResponse.json({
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
              windKmh: Number(((Number(cur?.wind?.speed ?? 2.5)) * 3.6).toFixed(1)),
              windGustKmh: Number(((Number(cur?.wind?.gust ?? 4)) * 3.6).toFixed(1)),
              rainProbPct: Number(cur?.clouds?.all ?? 20),
              vpdKpa,
              dewSpreadC: Number(((100 - rh) / 5).toFixed(1)),
            },
            totalRain5dMm: 0,
            forecast5d: [],
          });
        }
      } catch {
        // continue to 400 below
      }
    }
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
        windDirection: cur?.wind?.direction?.cardinal || 'CALM',
        rainProbPct: Number(cur?.precipitation?.probability?.percent ?? 0),
        rainQpfMm: Number(cur?.precipitation?.qpf?.quantity ?? 0),
        thunderstormProbPct: Number(cur?.thunderstormProbability ?? 0),
        vpdKpa,
        dewSpreadC,
      },
      forecast5d: days,
      totalRain5dMm,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Weather proxy failed' },
      { status: 500 }
    );
  }
}
