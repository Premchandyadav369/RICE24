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

function rpcOk(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json({ jsonrpc: '2.0', id: id ?? null, result });
}

function rpcError(id: string | number | null | undefined, code: number, message: string) {
  return NextResponse.json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
}

export async function GET() {
  return NextResponse.json({
    protocol: 'Model Context Protocol (JSON-RPC 2.0 over HTTP POST)',
    server: 'rice-agriculture-mcp',
    version: '1.2.0',
    methods: ['initialize', 'ping', 'tools/list', 'tools/call', 'resources/list', 'resources/read', 'prompts/list', 'prompts/get'],
    tools_count: RICE_MCP_TOOLS.length,
    free_community_tools_count: FREE_COMMUNITY_TOOLS.size,
    pro_commercial_tools_count: RICE_MCP_TOOLS.length - FREE_COMMUNITY_TOOLS.size,
    licensing: {
      model: 'Open-Core (Free Community + Commercial Pro Bearer Token)',
      header: 'Authorization: Bearer rice_pro_v1.<payload>.<sig> (or x-rice-license-key)',
      storefront_url: 'https://rice-24.vercel.app/mcp#connect',
    },
    resources_count: RICE_MCP_RESOURCES.length,
    prompts_count: RICE_MCP_PROMPTS.length,
  });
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
          'RICE Open Agriculture & Clean Energy MCP: 27 Free community tools run zero-auth via tools/call; 30 Pro tools accept Authorization: Bearer <RICE_PRO_KEY>.',
        _meta: {
          'io.modelcontextprotocol/serverInfo': { name: 'rice-agriculture-mcp', version: '1.2.0' },
        },
      });

    case 'initialize':
      return rpcOk(id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {}, resources: {}, prompts: {} },
        serverInfo: { name: 'rice-agriculture-mcp', version: '1.2.0' },
      });

    case 'notifications/initialized':
      return new NextResponse(null, { status: 202 });

    case 'ping':
      return rpcOk(id, {});

    case 'tools/list':
      return rpcOk(id, {
        tools: RICE_MCP_TOOLS.map((t) => ({
          name: t.name,
          description: `[${FREE_COMMUNITY_TOOLS.has(t.name) ? 'Free' : 'Pro'}] ${t.description}`,
          inputSchema: {
            type: 'object',
            properties: Object.fromEntries(
              t.parameters.map((p) => {
                const isBool =
                  p.includes('cold_') || p.includes('prefer_') || p.includes('enabled') || p.includes('zero_till') || p.includes('no_residue') || p.includes('consent_granted');
                const isNum =
                  /acres|days|pct|lat|lon|ph|kg|tree|qtl|cost|price|kw|tariff|families|margin|income/i.test(p) &&
                  !isBool;
                return [p, { type: isBool ? 'boolean' : isNum ? 'number' : 'string', description: `Parameter ${p}` }];
              })
            ),
          },
        })),
      });

    case 'tools/call': {
      const toolName = String(params.name || '').trim();
      const args =
        params.arguments && typeof params.arguments === 'object'
          ? (params.arguments as Record<string, unknown>)
          : {};
      if (!toolName) {
        return rpcError(id, -32602, 'Invalid params: missing tool name.');
      }
      const access = checkRpcToolAccess(toolName, req);
      if (!access.allowed) {
        return rpcOk(id, {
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
        });
      }
      try {
        await hydrateStoreFromSupabase();
        const res = await callUpstreamOrServerless(toolName, args);
        return rpcOk(id, {
          content: [{ type: 'text', text: JSON.stringify(res.envelope, null, 2) }],
          isError: res.envelope.status === 'error',
        });
      } catch (err) {
        return rpcOk(id, {
          content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
          isError: true,
        });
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
