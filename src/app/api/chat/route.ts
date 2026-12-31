import { NextRequest } from 'next/server';
import { createGroq } from '@ai-sdk/groq';
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  type ToolSet,
  type UIMessage,
  type UIMessageChunk,
} from 'ai';
import { z } from 'zod';
import { getEnvKey } from '@/lib/env';
import { getAiLanguageInstruction, isAppLang, LANG_META, type AppLang } from '@/lib/i18n';
import { callUpstreamOrServerless } from '@/lib/rice-mcp-engine';
import {
  getCompactSiteManifestPrompt,
  readSitePage,
  searchSiteContent,
} from '@/lib/site-knowledge';

export const dynamic = 'force-dynamic';
export const maxDuration = 45;

function extractLastUserQuery(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    if (msg.role === 'user' && Array.isArray(msg.parts)) {
      const txt = msg.parts
        .filter(
          (p): p is { type: 'text'; text: string } =>
            p?.type === 'text' && typeof (p as { text?: unknown }).text === 'string'
        )
        .map((p) => p.text)
        .join(' ')
        .trim();
      if (txt) return txt;
    }
  }
  return '';
}

function buildInProcessMcpTools(defaultPlot: {
  hubName: string;
  state: string;
  crop: string;
  acres: number;
  lat: number;
  lon: number;
}): ToolSet {
  const execMcp = async (name: string, args: Record<string, unknown>) => {
    try {
      const { engine, envelope } = await callUpstreamOrServerless(name, args);
      return { ok: true, engine, ...envelope };
    } catch (err) {
      return {
        ok: false,
        tool: name,
        error: err instanceof Error ? err.message : 'MCP execution failed',
      };
    }
  };

  return {
    get_weather: tool({
      description: 'Live hyperlocal weather, 1-14 day forecast, FAO-56 ET0, and agro alerts.',
      inputSchema: z.object({
        location: z.string().optional().describe('Village, town, or mandi name'),
        latitude: z.number().optional().describe('Latitude'),
        longitude: z.number().optional().describe('Longitude'),
        forecast_days: z.number().optional().describe('Forecast horizon days (1-14)'),
      }),
      execute: async (args) =>
        execMcp('get_weather', {
          location: args.location || defaultPlot.hubName,
          latitude: args.latitude ?? defaultPlot.lat,
          longitude: args.longitude ?? defaultPlot.lon,
          forecast_days: args.forecast_days ?? 7,
        }),
    }),
    get_spray_and_air_quality: tool({
      description: 'Live foliar & drone spraying safety window, wind drift, and air quality.',
      inputSchema: z.object({
        location: z.string().optional().describe('Location name'),
        latitude: z.number().optional().describe('Latitude'),
        longitude: z.number().optional().describe('Longitude'),
      }),
      execute: async (args) =>
        execMcp('get_spray_and_air_quality', {
          location: args.location || defaultPlot.hubName,
          latitude: args.latitude ?? defaultPlot.lat,
          longitude: args.longitude ?? defaultPlot.lon,
        }),
    }),
    get_soil_profile: tool({
      description: 'ISRIC SoilGrids v2.0 baseline pH, organic carbon, nitrogen, and USDA texture.',
      inputSchema: z.object({
        location: z.string().optional().describe('Location name'),
        latitude: z.number().optional().describe('Latitude'),
        longitude: z.number().optional().describe('Longitude'),
      }),
      execute: async (args) =>
        execMcp('get_soil_profile', {
          location: args.location || defaultPlot.hubName,
          latitude: args.latitude ?? defaultPlot.lat,
          longitude: args.longitude ?? defaultPlot.lon,
        }),
    }),
    recommend_crop: tool({
      description: 'Anti-glut crop rotation ranking across season, pH, soil texture, water, and climate.',
      inputSchema: z.object({
        season: z.string().optional().describe('kharif, rabi, or zaid'),
        location: z.string().optional().describe('Location name'),
        latitude: z.number().optional().describe('Latitude'),
        longitude: z.number().optional().describe('Longitude'),
        soil_ph: z.number().optional().describe('Soil pH'),
      }),
      execute: async (args) =>
        execMcp('recommend_crop', {
          season: args.season || 'rabi',
          location: args.location || defaultPlot.hubName,
          latitude: args.latitude ?? defaultPlot.lat,
          longitude: args.longitude ?? defaultPlot.lon,
          soil_ph: args.soil_ph ?? 6.6,
        }),
    }),
    calculate_fertilizer: tool({
      description: 'ICAR soil-test NPK dosage and exact 50 kg bag counts with INR cost.',
      inputSchema: z.object({
        crop: z.string().optional().describe('Crop name'),
        area_acres: z.number().optional().describe('Farm area in acres'),
      }),
      execute: async (args) =>
        execMcp('calculate_fertilizer', {
          crop: args.crop || defaultPlot.crop,
          area_acres: args.area_acres ?? defaultPlot.acres,
        }),
    }),
    get_irrigation_advice: tool({
      description: 'Live FAO-56 Penman-Monteith irrigation depth (mm) and exact liters.',
      inputSchema: z.object({
        crop: z.string().optional().describe('Crop name'),
        location: z.string().optional().describe('Location name'),
        latitude: z.number().optional().describe('Latitude'),
        longitude: z.number().optional().describe('Longitude'),
        area_acres: z.number().optional().describe('Farm area in acres'),
      }),
      execute: async (args) =>
        execMcp('get_irrigation_advice', {
          crop: args.crop || defaultPlot.crop,
          location: args.location || defaultPlot.hubName,
          latitude: args.latitude ?? defaultPlot.lat,
          longitude: args.longitude ?? defaultPlot.lon,
          area_acres: args.area_acres ?? defaultPlot.acres,
        }),
    }),
    get_mandi_prices: tool({
      description: 'Commodity mandi prices across India (AGMARKNET live / benchmark).',
      inputSchema: z.object({
        commodity: z.string().optional().describe('Crop or commodity name'),
        state: z.string().optional().describe('Indian state name'),
        district: z.string().optional().describe('District name'),
        limit: z.number().optional().describe('Max rows to return'),
      }),
      execute: async (args) =>
        execMcp('get_mandi_prices', {
          commodity: args.commodity || defaultPlot.crop,
          state: args.state || defaultPlot.state,
          district: args.district,
          limit: args.limit ?? 8,
        }),
    }),
    compare_markets_net_profit: tool({
      description: 'Rank mandis by net realization after OSRM freight, commission, and thermal spoilage.',
      inputSchema: z.object({
        commodity: z.string().optional().describe('Commodity name'),
        origin_location: z.string().optional().describe('Origin hub name'),
        latitude: z.number().optional().describe('Latitude'),
        longitude: z.number().optional().describe('Longitude'),
        quantity_qtl: z.number().optional().describe('Quantity in quintals'),
        cold_chain: z.boolean().optional().describe('Whether 10 km cold vault is used'),
      }),
      execute: async (args) =>
        execMcp('compare_markets_net_profit', {
          commodity: args.commodity || defaultPlot.crop,
          origin_location: args.origin_location || defaultPlot.hubName,
          latitude: args.latitude ?? defaultPlot.lat,
          longitude: args.longitude ?? defaultPlot.lon,
          quantity_qtl: args.quantity_qtl ?? 25,
          cold_chain: args.cold_chain ?? true,
        }),
    }),
    find_schemes: tool({
      description: 'Discover Central & State farmer schemes (PM-KISAN, Annadata Sukhibhava, PM-KUSUM, e-NWR).',
      inputSchema: z.object({
        state: z.string().optional().describe('State name'),
        query: z.string().optional().describe('Scheme keyword'),
        farmer_land_acres: z.number().optional().describe('Farmer land size in acres'),
      }),
      execute: async (args) =>
        execMcp('find_schemes', {
          state: args.state || defaultPlot.state,
          query: args.query,
          farmer_land_acres: args.farmer_land_acres ?? defaultPlot.acres,
        }),
    }),
    diagnose_crop_symptoms: tool({
      description: 'RICE Crop Doctor differential disease/pest triage with CIBRC safety.',
      inputSchema: z.object({
        crop: z.string().optional().describe('Crop name'),
        symptoms: z.string().describe('Observed leaf/stem/fruit symptoms'),
        location: z.string().optional().describe('Location name'),
      }),
      execute: async (args) =>
        execMcp('diagnose_crop_symptoms', {
          crop: args.crop || defaultPlot.crop,
          symptoms: args.symptoms,
          location: args.location || defaultPlot.hubName,
        }),
    }),
    detect_pest_and_disease: tool({
      description: 'PlantVillage + IP102 pathology & pest classification with PHI and CIBRC check.',
      inputSchema: z.object({
        crop: z.string().optional().describe('Crop name'),
        symptom_or_pest: z.string().describe('Symptom or pest query'),
        acres: z.number().optional().describe('Farm size in acres'),
      }),
      execute: async (args) =>
        execMcp('detect_pest_and_disease', {
          crop: args.crop || defaultPlot.crop,
          symptom_or_pest: args.symptom_or_pest,
          acres: args.acres ?? defaultPlot.acres,
        }),
    }),
    get_farm_twin_status: tool({
      description: 'Inspect closed-loop 6-Reality Farm Digital Twin telemetry and logged irrigations.',
      inputSchema: z.object({
        farm_id: z.string().optional().describe('Farm identifier'),
      }),
      execute: async (args) =>
        execMcp('get_farm_twin_status', {
          farm_id: args.farm_id || 'CHT-0281',
        }),
    }),
  };
}

async function buildDeterministicFallbackReply(
  query: string,
  plot: {
    hubName: string;
    state: string;
    crop: string;
    acres: number;
    modalPricePerQ: number;
    lat: number;
    lon: number;
  },
  lang: AppLang
): Promise<string> {
  const siteResult = searchSiteContent(query || plot.crop);
  const topPages = siteResult.matches
    .slice(0, 3)
    .map((hit) => `- [${hit.title}](${hit.slug}): ${hit.summary}`)
    .join('\n');

  let weatherLine = '';
  try {
    const w = await callUpstreamOrServerless('get_weather', {
      location: plot.hubName,
      latitude: plot.lat,
      longitude: plot.lon,
      forecast_days: 3,
    });
    const d = w.envelope.data as Record<string, unknown>;
    if (d && typeof d === 'object') {
      weatherLine = `- **Weather Telemetry (${plot.hubName})**: Temp \`${d.temperature_c ?? d.temp_c ?? '—'}°C\`, ET₀ \`${d.et0_mm_day ?? '—'} mm/day\`, Rain risk \`${d.rain_sum_mm ?? d.precipitation_mm ?? '—'} mm\`.`;
    }
  } catch {
    // skip telemetry line if unavailable
  }

  const introByLang: Record<AppLang, string> = {
    en: `**RICE Copilot Summary (${plot.hubName} · ${plot.crop})**`,
    te: `**RICE కోపైలట్ సారాంశం (${plot.hubName} · ${plot.crop})**`,
    hi: `**RICE कोपायलट सारांश (${plot.hubName} · ${plot.crop})**`,
    ta: `**RICE கோபைலட் சுருக்கம் (${plot.hubName} · ${plot.crop})**`,
    kn: `**RICE ಕೋಪೈಲಟ್ ಸಾರಾಂಶ (${plot.hubName} · ${plot.crop})**`,
  };

  return [
    introByLang[lang],
    '',
    `- **Active Plot**: ${plot.acres} acres · Modal Mandi \`₹${plot.modalPricePerQ.toLocaleString('en-IN')}/q\``,
    weatherLine,
    '',
    '**Recommended RICE Destinations**',
    topPages ||
      '- [Open Mobile SuperApp & B2B Terminal](/app)\n- [25-Workspace OS](/#platform)\n- [6-Reality Digital Twin](/digital-twin)',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      messages?: UIMessage[];
      pathname?: string;
      lang?: AppLang;
      plot?: {
        hubName?: string;
        state?: string;
        crop?: string;
        acres?: number;
        modalPricePerQ?: number;
        lat?: number;
        lon?: number;
      };
    };

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const pathname = typeof body.pathname === 'string' && body.pathname.trim() ? body.pathname.trim() : '/';
    const lang: AppLang = isAppLang(body.lang) ? body.lang : 'en';
    const plot = {
      hubName: body.plot?.hubName || 'Palamaner, AP',
      state: body.plot?.state || 'Andhra Pradesh',
      crop: body.plot?.crop || 'Tomato',
      acres: body.plot?.acres ?? 2.4,
      modalPricePerQ: body.plot?.modalPricePerQ ?? 3120,
      lat: body.plot?.lat ?? 13.2008,
      lon: body.plot?.lon ?? 78.7458,
    };

    const siteTools: ToolSet = {
      searchSiteContent: tool({
        description:
          'Search RICE Bharat website routes, mobile SuperApp modes (Farmer, FPO, B2B), workspaces, APIs, and investor/MCP documentation.',
        inputSchema: z.object({
          query: z.string().describe('Keywords or topic the visitor is asking about'),
        }),
        execute: async ({ query }) => searchSiteContent(query),
      }),
      readPage: tool({
        description:
          'Read detailed page summary, highlights, and llms.txt details for a specific RICE site route slug (e.g. "/", "/app", "/digital-twin", "/mcp", "/investors", "/investors#game-theory").',
        inputSchema: z.object({
          slug: z.string().describe('Route slug such as "/", "/app", "/mcp", "/investors", "/digital-twin"'),
        }),
        execute: async ({ slug }) => readSitePage(slug),
      }),
    };

    const combinedTools: ToolSet = {
      ...siteTools,
      ...buildInProcessMcpTools(plot),
    };

    const groqKey = getEnvKey('GROQ_API_KEY');
    const lastUserQuery = extractLastUserQuery(messages);
    const modelMessages = await convertToModelMessages(messages);

    const systemPrompt = `You are **RICE Copilot**, the floating corner AI assistant for RICE Bharat (Revolution In Cultivating Excellence) powered by Groq + live in-process RICE MCP tools.
Visitor's active route (pathname): "${pathname}"
Preferred language: ${LANG_META[lang].englishName} (${LANG_META[lang].nativeLabel}) — ${getAiLanguageInstruction(lang)}
Active Visitor Plot: ${plot.hubName} (${plot.state}) | Crop=${plot.crop} | Acres=${plot.acres} | Modal Mandi=₹${plot.modalPricePerQ}/q | Coords=(${plot.lat}, ${plot.lon}).

${getCompactSiteManifestPrompt()}

GUIDELINES:
1. Keep replies crisp, structured, and visually easy to scan:
   - Start with a concise bold one-line answer or **Summary**.
   - Use short bullet points (\`- \`) or numbered steps (\`1. \`) with clear **bold labels** for metrics, prices (₹), or next actions.
   - Use compact Markdown tables (\`| Column | Value |\`) ONLY when comparing multiple numbers/mandis/crops; never draw raw ASCII box art.
   - Include **clickable markdown links** to relevant internal routes (e.g. [Open Mobile SuperApp & B2B Terminal](/app), [Anti-Glut Game Theory Sim](/investors#game-theory), [64-Tool RICE MCP Studio](/mcp), [6-Reality Digital Twin](/digital-twin), [25-Workspace OS](/#platform)).
2. Use \`searchSiteContent\` or \`readPage\` whenever the user asks about platform features, navigation, pricing, FPOs, B2B buyers, or investor metrics.
3. Use live MCP tools (\`get_weather\`, \`get_mandi_prices\`, \`get_soil_profile\`, \`recommend_crop\`, \`find_schemes\`, \`diagnose_crop_symptoms\`, etc.) when the visitor asks for live weather, crop prices, soil, pests, or agronomic calculations.
4. Always write a clear, helpful user-facing response after running tools—never end silently on a tool call, and never output raw JSON dumps or think tags.
5. Style discipline: never use AI cliché filler ("Certainly!", "Great question!", "I hope this helps!", "revolutionary", "seamless", "leverage", "unlock", "game-changer", "empower", "holistic"), avoid prose em-dashes, and lead straight with concrete numbers (₹/q, mm, days, %, coordinates).
6. Never fabricate external stats or financial commitments; be transparent that the 30–50 acre FPO field LOI is currently onboarding.`;

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        writer.write({ type: 'start' });

        let hasText = false;
        const streamModelPass = async (modelId: string, withMcp: boolean) => {
          if (!groqKey) return false;
          const groq = createGroq({ apiKey: groqKey });
          const passTools = withMcp ? combinedTools : siteTools;
          const isReasoning = modelId.startsWith('openai/gpt-oss');

          let sawError = false;
          let passHasText = false;

          try {
            const result = streamText({
              model: groq(modelId),
              system: systemPrompt,
              messages: modelMessages,
              tools: passTools,
              ...(isReasoning
                ? {
                    providerOptions: {
                      groq: {
                        reasoningEffort: 'low',
                        reasoningFormat: 'hidden',
                      },
                    },
                  }
                : {}),
              stopWhen: stepCountIs(7),
              prepareStep: ({ stepNumber }) => (stepNumber >= 4 ? { activeTools: [] } : undefined),
              onError: ({ error }) => {
                sawError = true;
                console.error(`[/api/chat ${modelId} stream error]`, error);
              },
            });

            const uiStream = result.toUIMessageStream({
              sendStart: false,
              sendFinish: false,
              sendReasoning: false,
              onError: () => '__STREAM_ERROR__',
            });

            const reader = uiStream.getReader();
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              const chunk = value as UIMessageChunk;
              if (chunk.type === 'error') {
                sawError = true;
                break;
              }
              if (chunk.type === 'text-delta' && chunk.delta.trim().length > 0) {
                passHasText = true;
              }
              writer.write(chunk);
            }
          } catch (err) {
            sawError = true;
            console.error(`[/api/chat ${modelId} exception]`, err);
          }

          return !sawError && passHasText;
        };

        hasText = await streamModelPass('openai/gpt-oss-120b', true);

        if (!hasText) {
          hasText = await streamModelPass('llama-3.3-70b-versatile', true);
        }

        if (!hasText) {
          const apInfKey = getEnvKey('AP_LIVING_LABS_INFERENCE_KEY');
          const apInfUrl = (
            getEnvKey('AP_LIVING_LABS_INFERENCE_URL') || 'https://inference-dashboard.ailivinglabs.ap.gov.in/v1'
          ).replace(/\/+$/, '');
          if (apInfKey) {
            try {
              const apRes = await fetch(`${apInfUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${apInfKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  model: lang === 'en' ? 'google/gemma-4-31B-it' : 'sarvam-30b',
                  temperature: 0.25,
                  max_tokens: 900,
                  messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: lastUserQuery || 'Summarize RICE Bharat capabilities.' },
                  ],
                }),
                signal: AbortSignal.timeout(18000),
              });
              if (apRes.ok) {
                const apJson = await apRes.json();
                const apRaw = String(apJson?.choices?.[0]?.message?.content || '');
                const apClean = apRaw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
                if (apClean) {
                  hasText = true;
                  const id = `ap-sov-${Date.now()}`;
                  writer.write({ type: 'text-start', id });
                  writer.write({ type: 'text-delta', id, delta: apClean });
                  writer.write({ type: 'text-end', id });
                }
              }
            } catch {
              // Fall through to deterministic fallback below
            }
          }
        }

        if (!hasText) {
          const fallbackText = await buildDeterministicFallbackReply(lastUserQuery, plot, lang);
          const id = `fallback-${Date.now()}`;
          writer.write({ type: 'text-start', id });
          writer.write({ type: 'text-delta', id, delta: fallbackText });
          writer.write({ type: 'text-end', id });
        }

        writer.write({ type: 'finish', finishReason: 'stop' });
      },
      onError: (err) => (err instanceof Error ? err.message : 'Copilot stream error'),
    });

    return createUIMessageStreamResponse({ stream });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Chat backend error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
