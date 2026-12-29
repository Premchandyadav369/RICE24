import { NextRequest } from 'next/server';
import { getAiLanguageInstruction, isAppLang, LANG_META, type AppLang } from '@/lib/i18n';
import { createGroq } from '@ai-sdk/groq';
import { createMCPClient } from '@ai-sdk/mcp';
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
  type ToolSet,
  type UIMessage,
} from 'ai';
import { z } from 'zod';
import { getEnvKey } from '@/lib/env';
import {
  getCompactSiteManifestPrompt,
  readSitePage,
  searchSiteContent,
} from '@/lib/site-knowledge';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const CHAT_MCP_ALLOWLIST = new Set<string>([
  'get_weather',
  'get_spray_and_air_quality',
  'get_soil_profile',
  'recommend_crop',
  'calculate_fertilizer',
  'get_irrigation_advice',
  'get_mandi_prices',
  'compare_markets_net_profit',
  'find_schemes',
  'diagnose_crop_symptoms',
  'detect_pest_and_disease',
  'get_farm_twin_status',
]);

export async function POST(req: NextRequest) {
  let mcpClient: Awaited<ReturnType<typeof createMCPClient>> | null = null;
  const closeMcp = async () => {
    if (!mcpClient) return;
    const client = mcpClient;
    mcpClient = null;
    try {
      await client.close();
    } catch {
      // ignore close errors
    }
  };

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
    const groqKey = getEnvKey('GROQ_API_KEY');

    if (!groqKey) {
      return new Response(
        JSON.stringify({ error: 'GROQ_API_KEY is not configured in environment.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Connect Vercel AI SDK MCP Client to RICE's live HTTP JSON-RPC MCP endpoint
    let mcpTools: ToolSet = {};
    const mcpUrl = `${req.nextUrl.origin}/api/rice-mcp/rpc`;
    try {
      mcpClient = await createMCPClient({
        transport: { type: 'http', url: mcpUrl },
        protocolVersionDiscovery: false,
      });
      const discovered = await mcpClient.tools();
      for (const [name, definition] of Object.entries(discovered)) {
        if (CHAT_MCP_ALLOWLIST.has(name) && definition) {
          mcpTools[name] = definition as ToolSet[string];
        }
      }
    } catch {
      await closeMcp();
      mcpTools = {};
    }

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
      ...mcpTools,
    };

    const groq = createGroq({ apiKey: groqKey });
    const plotContext = body.plot
      ? `Active Visitor Plot: ${body.plot.hubName || 'Palamaner, AP'} | Crop=${body.plot.crop || 'Tomato'} | Acres=${body.plot.acres ?? 2.4} | Modal Mandi=₹${body.plot.modalPricePerQ ?? 3120}/q | Coords=(${body.plot.lat ?? 13.2}, ${body.plot.lon ?? 78.75}).`
      : 'Active Visitor Plot: Palamaner, AP (Tomato, 2.4 ac).';

    const systemPrompt = `You are **RICE Copilot**, the floating corner AI assistant for RICE Bharat (Revolution In Cultivating Excellence) powered by Groq + live RICE MCP tools.
Visitor's active route (pathname): "${pathname}"
Preferred language: ${LANG_META[lang].englishName} (${LANG_META[lang].nativeLabel}) — ${getAiLanguageInstruction(lang)}
${plotContext}

${getCompactSiteManifestPrompt()}

GUIDELINES:
1. Keep replies crisp, structured, and visually easy to scan:
   - Start with a concise bold one-line answer or **Summary**.
   - Use short bullet points (\`- \`) or numbered steps (\`1. \`) with clear **bold labels** for metrics, prices (₹), or next actions.
   - Use compact Markdown tables (\`| Column | Value |\`) ONLY when comparing multiple numbers/mandis/crops; never draw raw ASCII box art.
   - Include **clickable markdown links** to relevant internal routes (e.g. [Open Mobile SuperApp & B2B Terminal](/app), [Anti-Glut Game Theory Sim](/investors#game-theory), [57-Tool RICE MCP Studio](/mcp), [6-Reality Digital Twin](/digital-twin), [25-Workspace OS](/#platform)).
2. Use \`searchSiteContent\` or \`readPage\` whenever the user asks about platform features, navigation, pricing, FPOs, B2B buyers, or investor metrics.
3. Use live MCP tools (\`get_weather\`, \`get_mandi_prices\`, \`get_soil_profile\`, \`recommend_crop\`, \`find_schemes\`, \`diagnose_crop_symptoms\`, etc.) when the visitor asks for live weather, crop prices, soil, pests, or agronomic calculations.
4. Never output internal reasoning/think tags or raw JSON dumps.
5. Never fabricate external stats or financial commitments; be transparent that the 30–50 acre FPO field LOI is currently onboarding.`;

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: groq('openai/gpt-oss-120b'),
      system: systemPrompt,
      messages: modelMessages,
      tools: combinedTools,
      providerOptions: {
        groq: {
          reasoningEffort: 'low',
          reasoningFormat: 'hidden',
        },
      },
      stopWhen: stepCountIs(5),
      onFinish: async () => {
        await closeMcp();
      },
      onError: async ({ error }) => {
        console.error('[/api/chat onError]', error);
        await closeMcp();
      },
    });

    return result.toUIMessageStreamResponse({
      onError: (error) => {
        const msg = error instanceof Error ? error.message : String(error);
        console.error('[/api/chat stream response error]', msg);
        return `Copilot error: ${msg}`;
      },
    });
  } catch (err) {
    await closeMcp();
    const message = err instanceof Error ? err.message : 'Chat backend error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
