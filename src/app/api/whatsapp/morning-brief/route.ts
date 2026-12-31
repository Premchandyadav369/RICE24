import { NextRequest, NextResponse } from 'next/server';
import { getEnvKey } from '@/lib/env';
import {
  buildMandalMicroclimateAssessment,
  buildWaterAndGroundwaterAssessment,
  stripThinkTags,
} from '@/lib/ap-living-labs';
import { callUpstreamOrServerless } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

type BriefLang = 'en' | 'te' | 'hi' | 'ta' | 'kn';

function normalizeLang(val?: string | null): BriefLang {
  if (val === 'te' || val === 'hi' || val === 'ta' || val === 'kn') return val;
  return 'en';
}

function buildLocalizedMorningMessage(input: {
  lang: BriefLang;
  hubName: string;
  crop: string;
  tempC: number;
  humidityPct: number;
  windKmh: number;
  sprayStatus: string;
  dripLiters: number;
  acres: number;
  mandiName: string;
  modalPerQ: number;
  waterAdvisory: string;
}): string {
  const { lang, hubName, crop, tempC, humidityPct, windKmh, sprayStatus, dripLiters, acres, mandiName, modalPerQ, waterAdvisory } =
    input;

  if (lang === 'te') {
    return [
      `🌾 *RICE ఉదయం రైతు బులెటిన్ · ${hubName}*`,
      `• వాతావరణం: ${tempC}°C | తేమ ${humidityPct}% | గాలి ${windKmh} km/h -> స్ప్రే స్థితి: *${sprayStatus}*`,
      `• డ్రిప్ నీరు (${acres} ac ${crop}): ~${dripLiters.toLocaleString('en-IN')} లీటర్లు`,
      `• మండి ధర (${mandiName}): ₹${modalPerQ.toLocaleString('en-IN')}/క్వింటాల్`,
      `• నీటి జాగ్రత్త: ${waterAdvisory}`,
    ].join('\n');
  }
  if (lang === 'hi') {
    return [
      `🌾 *RICE सुबह किसान बुलेटिन · ${hubName}*`,
      `• मौसम: ${tempC}°C | नमी ${humidityPct}% | हवा ${windKmh} km/h -> स्प्रे स्थिति: *${sprayStatus}*`,
      `• ड्रिप सिंचाई (${acres} एकड़ ${crop}): ~${dripLiters.toLocaleString('en-IN')} लीटर`,
      `• मंडी भाव (${mandiName}): ₹${modalPerQ.toLocaleString('en-IN')}/क्विंटल`,
      `• पानी चेतावनी: ${waterAdvisory}`,
    ].join('\n');
  }
  if (lang === 'ta') {
    return [
      `🌾 *RICE காலை விவசாயி அறிக்கை · ${hubName}*`,
      `• வானிலை: ${tempC}°C | ஈரப்பதம் ${humidityPct}% | காற்று ${windKmh} km/h -> தெளிப்பு: *${sprayStatus}*`,
      `• சொட்டுநீர் (${acres} ஏக்கர் ${crop}): ~${dripLiters.toLocaleString('en-IN')} லிட்டர்`,
      `• மண்டி விலை (${mandiName}): ₹${modalPerQ.toLocaleString('en-IN')}/குவிண்டால்`,
    ].join('\n');
  }
  if (lang === 'kn') {
    return [
      `🌾 *RICE ಬೆಳಗಿನ ರೈತ ಬುಲೆಟಿನ್ · ${hubName}*`,
      `• ಹವಾಮಾನ: ${tempC}°C | ತೇವಾಂಶ ${humidityPct}% | ಗಾಳಿ ${windKmh} km/h -> ಸಿಂಪಡಣೆ: *${sprayStatus}*`,
      `• ಹನಿ ನೀರಾವರಿ (${acres} ಎಕರೆ ${crop}): ~${dripLiters.toLocaleString('en-IN')} ಲೀಟರ್`,
      `• ಮಂಡಿ ದರ (${mandiName}): ₹${modalPerQ.toLocaleString('en-IN')}/ಕ್ವಿಂಟಾಲ್`,
    ].join('\n');
  }

  return [
    `🌾 *RICE 06:00 AM Farmer Dispatch · ${hubName}*`,
    `• Weather & AWARE Spray: ${tempC}°C | RH ${humidityPct}% | Wind ${windKmh} km/h -> *${sprayStatus}*`,
    `• Drip Target (${acres} ac ${crop}): ~${dripLiters.toLocaleString('en-IN')} L today`,
    `• Live Mandi (${mandiName}): ₹${modalPerQ.toLocaleString('en-IN')}/q modal`,
    `• Water Lab: ${waterAdvisory}`,
  ].join('\n');
}

async function generateMorningBrief(params: {
  hubName: string;
  district: string;
  mandal: string;
  crop: string;
  acres: number;
  lat: number;
  lon: number;
  lang: BriefLang;
  useSovereignAi?: boolean;
  dispatchWebhook?: boolean;
}) {
  const t0 = Date.now();
  let tempC = 26.2;
  let humidityPct = 64;
  let windKmh = 8.4;
  let rain24hMm = 0;
  let et0 = 4.6;
  let mandiName = `${params.mandal} APMC`;
  let modalPerQ = 2450;

  try {
    const [wRes, mRes] = await Promise.all([
      callUpstreamOrServerless('get_weather', {
        latitude: params.lat,
        longitude: params.lon,
        forecast_days: 3,
      }),
      callUpstreamOrServerless('get_mandi_prices', {
        commodity: params.crop,
        location: params.mandal,
      }),
    ]);

    const wd = (wRes.envelope.data || {}) as {
      current?: {
        temperature_c?: number;
        humidity_pct?: number;
        wind_speed_kmh?: number;
        precipitation_mm?: number;
      };
      daily_forecast?: Array<{ et0_mm?: number; precipitation_mm?: number }>;
    };
    if (typeof wd.current?.temperature_c === 'number') tempC = wd.current.temperature_c;
    if (typeof wd.current?.humidity_pct === 'number') humidityPct = wd.current.humidity_pct;
    if (typeof wd.current?.wind_speed_kmh === 'number') windKmh = wd.current.wind_speed_kmh;
    if (typeof wd.current?.precipitation_mm === 'number') rain24hMm = wd.current.precipitation_mm;
    if (typeof wd.daily_forecast?.[0]?.et0_mm === 'number') et0 = wd.daily_forecast[0].et0_mm;

    const md = (mRes.envelope.data || {}) as {
      top_markets?: Array<{ market?: string; modal_price_inr_per_qtl?: number }>;
    };
    if (Array.isArray(md.top_markets) && md.top_markets[0]) {
      mandiName = md.top_markets[0].market || mandiName;
      modalPerQ = Number(md.top_markets[0].modal_price_inr_per_qtl || modalPerQ);
    }
  } catch {
    // Graceful baseline fallback
  }

  const micro = buildMandalMicroclimateAssessment({
    district: params.district,
    mandal: params.mandal,
    tempC,
    humidityPct,
    windKmh,
    rain24hMm,
  });
  const water = buildWaterAndGroundwaterAssessment({
    district: params.district,
    mandal: params.mandal,
    crop: params.crop,
  });

  const netEt = Math.max(0.5, et0 * 0.95 - (rain24hMm / 5) * 0.75);
  const dripLiters = Math.round(((netEt * 4046.86) / 0.9) * params.acres);

  let message = buildLocalizedMorningMessage({
    lang: params.lang,
    hubName: params.hubName,
    crop: params.crop,
    tempC: micro.weatherBaseline.tempC,
    humidityPct: micro.weatherBaseline.humidityPct,
    windKmh: micro.weatherBaseline.windKmh,
    sprayStatus: micro.decisions.sprayWindowStatus,
    dripLiters,
    acres: params.acres,
    mandiName,
    modalPerQ,
    waterAdvisory: water.rwsOneChemicalSummary.tankMixHydrolysisWarning,
  });

  let modelUsed = 'deterministic-aware-mandi-brief';

  if (params.useSovereignAi) {
    const infKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
    const baseUrl = (
      getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1'
    ).replace(/\/+$/, '');
    const sovModel = params.lang === 'en' ? 'google/gemma-4-31B-it' : 'sarvam-30b';
    if (infKey) {
      try {
        const res = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${infKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: sovModel,
            temperature: 0.2,
            max_tokens: 320,
            messages: [
              {
                role: 'user',
                content: `Rewrite this WhatsApp Morning Farmer Bulletin cleanly in ${params.lang} using concise emojis & bullets, preserving EVERY exact number:\n\n${message}`,
              },
            ],
          }),
          signal: AbortSignal.timeout(12000),
        });
        if (res.ok) {
          const data = await res.json();
          const cleaned = stripThinkTags(String(data?.choices?.[0]?.message?.content || ''));
          if (cleaned) {
            message = cleaned;
            modelUsed = String(data?.model || sovModel);
          }
        }
      } catch {
        // Keep structured brief intact
      }
    }
  }

  let webhookDispatched = false;
  if (params.dispatchWebhook && process.env.RICE_WEBHOOK_URL) {
    try {
      const wh = await fetch(process.env.RICE_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'morning_whatsapp_brief',
          hubName: params.hubName,
          crop: params.crop,
          lang: params.lang,
          message,
          generatedAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(5000),
      });
      webhookDispatched = wh.ok;
    } catch {
      webhookDispatched = false;
    }
  }

  return {
    ok: true,
    scheduleWindow: '06:00 IST Daily Farmer Push',
    latencyMs: Date.now() - t0,
    modelUsed,
    webhookDispatched,
    hubName: params.hubName,
    crop: params.crop,
    lang: params.lang,
    metrics: {
      tempC: micro.weatherBaseline.tempC,
      humidityPct: micro.weatherBaseline.humidityPct,
      windKmh: micro.weatherBaseline.windKmh,
      sprayWindowStatus: micro.decisions.sprayWindowStatus,
      dripLiters,
      mandiName,
      modalPerQ,
      groundwaterStress: water.openGroundwaterSummary.stressCategory,
    },
    message,
    whatsappShareUrl: `https://wa.me/919030822369?text=${encodeURIComponent(message)}`,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const res = await generateMorningBrief({
    hubName: searchParams.get('hub') || 'Palamaner, AP',
    district: searchParams.get('district') || 'Chittoor',
    mandal: searchParams.get('mandal') || 'Palamaner',
    crop: searchParams.get('crop') || 'Tomato',
    acres: Math.max(0.5, Number(searchParams.get('acres')) || 2),
    lat: Number(searchParams.get('lat')) || 13.2008,
    lon: Number(searchParams.get('lon')) || 78.7458,
    lang: normalizeLang(searchParams.get('lang')),
    useSovereignAi: searchParams.get('ai') === '1',
    dispatchWebhook: searchParams.get('dispatch') === '1',
  });
  return NextResponse.json(res);
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    hubName?: string;
    district?: string;
    mandal?: string;
    crop?: string;
    acres?: number;
    lat?: number;
    lon?: number;
    lang?: string;
    useSovereignAi?: boolean;
    dispatchWebhook?: boolean;
  };
  const hub = body.hubName || 'Palamaner, AP';
  const mandal = body.mandal || hub.split(',')[0].trim() || 'Palamaner';
  const res = await generateMorningBrief({
    hubName: hub,
    district: body.district || 'Chittoor',
    mandal,
    crop: body.crop || 'Tomato',
    acres: Math.max(0.5, Number(body.acres) || 2),
    lat: Number(body.lat) || 13.2008,
    lon: Number(body.lon) || 78.7458,
    lang: normalizeLang(body.lang),
    useSovereignAi: Boolean(body.useSovereignAi),
    dispatchWebhook: Boolean(body.dispatchWebhook),
  });
  return NextResponse.json(res);
}
