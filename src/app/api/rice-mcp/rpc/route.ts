import { NextRequest, NextResponse } from 'next/server';
import {
  RICE_MCP_RESOURCES,
  RICE_MCP_TOOLS,
  callUpstreamOrServerless,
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
    version: '1.1.0',
    methods: ['initialize', 'ping', 'tools/list', 'tools/call', 'resources/list', 'resources/read'],
    tools_count: RICE_MCP_TOOLS.length,
    resources_count: RICE_MCP_RESOURCES.length,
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
    case 'initialize':
      return rpcOk(id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: 'rice-agriculture-mcp', version: '1.1.0' },
      });

    case 'notifications/initialized':
      return NextResponse.json({ ok: true });

    case 'ping':
      return rpcOk(id, {});

    case 'tools/list':
      return rpcOk(id, {
        tools: RICE_MCP_TOOLS.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: {
            type: 'object',
            properties: Object.fromEntries(
              t.parameters.map((p) => {
                const isBool = p.includes('cold_chain') || p.includes('prefer_');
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
      try {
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

    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}
