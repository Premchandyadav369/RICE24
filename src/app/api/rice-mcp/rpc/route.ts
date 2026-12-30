import { NextRequest, NextResponse } from 'next/server';
import { hydrateStoreFromSupabase } from '@/lib/rice-persistent-store';
import { FREE_COMMUNITY_TOOLS, checkRpcToolAccess } from '@/lib/mcp-license';
import {
  RICE_MCP_PROMPTS,
  RICE_MCP_RESOURCES,
  RICE_MCP_TOOLS,
  callUpstreamOrServerless,
  getPromptPayload,
  getResourcePayload,
} from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-rice-license-key, Mcp-Session-Id',
  'X-RICE-MCP-Version': '1.3.0',
} as const;

const RESOURCE_TEMPLATES = [
  {
    uriTemplate: 'rice://crops/{crop}',
    name: 'crop_profile_template',
    description: 'FAO-56 Kc, soil bounds, and NPK targets for any supported crop.',
    mimeType: 'application/json',
  },
  {
    uriTemplate: 'rice://schemes/{state}',
    name: 'state_schemes_template',
    description: 'Active central and state agricultural subsidies by Indian state.',
    mimeType: 'application/json',
  },
  {
    uriTemplate: 'rice://geojson/{hub}',
    name: 'eudr_geojson_template',
    description: 'RFC 7946 OGC GeoJSON and EUDR compliance polygon by district hub.',
    mimeType: 'application/geo+json',
  },
];

function rpcOk(
  id: string | number | null | undefined,
  result: unknown,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(
    { jsonrpc: '2.0', id: id ?? null, result },
    {
      headers: {
        ...CORS_HEADERS,
        'X-RICE-Tools-Count': String(RICE_MCP_TOOLS.length),
        ...extraHeaders,
      },
    }
  );
}

function rpcError(id: string | number | null | undefined, code: number, message: string) {
  return NextResponse.json(
    { jsonrpc: '2.0', id: id ?? null, error: { code, message } },
    { headers: CORS_HEADERS }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    {
      protocol: 'Model Context Protocol (JSON-RPC 2.0 over HTTP POST)',
      supportedVersions: ['2025-11-25', '2025-03-26', '2024-11-05'],
      server: 'rice-agriculture-mcp',
      version: '1.3.0',
      methods: [
        'initialize',
        'ping',
        'tools/list',
        'tools/call',
        'resources/list',
        'resources/templates/list',
        'resources/read',
        'prompts/list',
        'prompts/get',
      ],
      tools_count: RICE_MCP_TOOLS.length,
      free_community_tools_count: FREE_COMMUNITY_TOOLS.size,
      pro_commercial_tools_count: RICE_MCP_TOOLS.length - FREE_COMMUNITY_TOOLS.size,
      licensing: {
        model: 'Open-Core (Free Community + Commercial Pro Bearer Token)',
        header: 'Authorization: Bearer rice_pro_v1.<payload>.<sig> (or x-rice-license-key)',
        storefront_url: 'https://rice-24.vercel.app/mcp#connect',
      },
      resources_count: RICE_MCP_RESOURCES.length,
      resource_templates_count: RESOURCE_TEMPLATES.length,
      prompts_count: RICE_MCP_PROMPTS.length,
    },
    { headers: CORS_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  let body: JsonRpcRequest;
  try {
    body = (await req.json()) as JsonRpcRequest;
  } catch {
    return rpcError(null, -32700, 'Parse error: invalid JSON.');
  }

  const { id, method, params = {} } = body;
  if (!method) {
    return rpcError(id, -32600, 'Invalid Request: missing method.');
  }

  switch (method) {
    case 'server/discover':
      return rpcOk(id, {
        supportedVersions: ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'],
        capabilities: { tools: {}, resources: {}, prompts: {} },
        instructions:
          `RICE Open Agriculture & Clean Energy MCP: ${FREE_COMMUNITY_TOOLS.size} Free community tools run zero-auth via tools/call; ${RICE_MCP_TOOLS.length - FREE_COMMUNITY_TOOLS.size} Pro tools accept Authorization: Bearer <RICE_PRO_KEY>.`,
        _meta: {
          'io.modelcontextprotocol/serverInfo': { name: 'rice-agriculture-mcp', version: '1.3.0' },
        },
      });

    case 'initialize': {
      const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : '2025-03-26';
      const supported = ['2025-11-25', '2025-03-26', '2024-11-05'];
      const negotiated = supported.includes(requested) ? requested : '2025-03-26';
      return rpcOk(id, {
        protocolVersion: negotiated,
        capabilities: { tools: { listChanged: false }, resources: { subscribe: false }, prompts: { listChanged: false } },
        serverInfo: { name: 'rice-agriculture-mcp', version: '1.3.0' },
      });
    }

    case 'notifications/initialized':
      return new NextResponse(null, { status: 202, headers: CORS_HEADERS });

    case 'ping':
      return rpcOk(id, {});

    case 'tools/list':
      return rpcOk(id, {
        tools: RICE_MCP_TOOLS.map((t) => {
          const isFree = FREE_COMMUNITY_TOOLS.has(t.name);
          const isWrite = t.name === 'register_farm' || t.name === 'log_farm_event' || t.name === 'post_shared_load';
          const usesExternalNetwork =
            t.name.includes('weather') ||
            t.name.includes('rainfall') ||
            t.name.includes('ndvi') ||
            t.name.includes('soil_profile') ||
            t.name.includes('mandi') ||
            t.name.includes('road_route') ||
            t.name.includes('fao_global');
          return {
            name: t.name,
            description: `[${isFree ? 'Free' : 'Pro'}] ${t.description}`,
            annotations: {
              readOnlyHint: !isWrite,
              destructiveHint: false,
              idempotentHint: !isWrite,
              openWorldHint: usesExternalNetwork,
            },
            'x-tier': isFree ? 'free' : 'pro',
            'x-category': t.category,
            inputSchema: {
              type: 'object',
              properties: Object.fromEntries(
                t.parameters.map((p) => {
                  const isBool =
                    p.includes('cold_') || p.includes('prefer_') || p.includes('enabled') || p.includes('zero_till') || p.includes('no_residue') || p.includes('consent_granted');
                  const isNum =
                    /acres|days|pct|lat|lon|ph|kg|tree|qtl|cost|price|kw|tariff|families|margin|income|et0|yield/i.test(p) &&
                    !isBool;
                  return [p, { type: isBool ? 'boolean' : isNum ? 'number' : 'string', description: `Parameter ${p}` }];
                })
              ),
            },
          };
        }),
      });

    case 'tools/call': {
      const t0 = Date.now();
      const toolName = String(params.name || '').trim();
      const args =
        params.arguments && typeof params.arguments === 'object'
          ? (params.arguments as Record<string, unknown>)
          : {};
      if (!toolName) {
        return rpcError(id, -32602, 'Invalid params: missing tool name.');
      }
      const access = checkRpcToolAccess(toolName, req);
      const authHeaders = {
        'X-RICE-License-Tier': access.isFreeTool ? 'free' : access.license.tier,
        'X-Execution-Ms': String(Date.now() - t0),
      };
      if (!access.allowed) {
        return rpcOk(
          id,
          {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    status: 'license_required',
                    tool: toolName,
                    tier_required: 'pro',
                    message: `Commercial Pro license required for external RPC execution of '${toolName}'. ${FREE_COMMUNITY_TOOLS.size} core agronomy & farmer baseline tools run free without a key.`,
                    reason: access.license.reason,
                    how_to_unlock:
                      'Pass header `Authorization: Bearer <RICE_PRO_KEY>` or `x-rice-license-key`. Purchase commercial access via MCPMarketHUB or test interactively at https://rice-24.vercel.app/mcp.',
                  },
                  null,
                  2
                ),
              },
            ],
            isError: true,
          },
          authHeaders
        );
      }
      try {
        await hydrateStoreFromSupabase();
        const res = await callUpstreamOrServerless(toolName, args);
        return rpcOk(
          id,
          {
            content: [{ type: 'text', text: JSON.stringify(res.envelope, null, 2) }],
            isError: res.envelope.status === 'error',
          },
          {
            ...authHeaders,
            'X-Execution-Ms': String(Date.now() - t0),
          }
        );
      } catch (err) {
        return rpcOk(
          id,
          {
            content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
            isError: true,
          },
          authHeaders
        );
      }
    }

    case 'resources/list':
      return rpcOk(id, {
        resources: RICE_MCP_RESOURCES.map((r) => ({
          uri: r.uri,
          name: r.name,
          description: r.description,
          mimeType: 'application/json',
        })),
      });

    case 'resources/templates/list':
      return rpcOk(id, {
        resourceTemplates: RESOURCE_TEMPLATES,
      });

    case 'resources/read': {
      const uri = String(params.uri || '');
      const payload = getResourcePayload(uri);
      if (!payload) {
        return rpcError(id, -32002, `Resource not found: ${uri}`);
      }
      return rpcOk(id, {
        contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(payload, null, 2) }],
      });
    }

    case 'prompts/list':
      return rpcOk(id, { prompts: RICE_MCP_PROMPTS });

    case 'prompts/get': {
      const name = String(params.name || '');
      const promptArgs =
        params.arguments && typeof params.arguments === 'object'
          ? Object.fromEntries(Object.entries(params.arguments as Record<string, unknown>).map(([k, v]) => [k, String(v ?? '')]))
          : {};
      const payload = getPromptPayload(name, promptArgs);
      if (!payload) {
        return rpcError(id, -32602, `Prompt not found: ${name}`);
      }
      return rpcOk(id, payload);
    }

    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}
