import { NextResponse } from 'next/server';
import { RICE_MCP_PROMPTS, RICE_MCP_RESOURCES, RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const rpcUrl = `${origin}/api/rice-mcp/rpc`;
  return NextResponse.json(
    {
      $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
      schema: 'https://modelcontextprotocol.io/discovery/v1',
      name: 'io.github.premchandyadav369/rice-mcp',
      displayName: 'RICE Open Agriculture & Clean Energy MCP',
      description:
        'Open-Core 57-tool Model Context Protocol server for Indian smallholder agronomy, live AGMARKNET mandi pricing, Sentinel-2 telemetry, FAO-56 irrigation, leaf pathology, solar agrivoltaics, and anti-glut game-theoretic optimization.',
      version: '1.2.0',
      protocolVersion: '2024-11-05',
      license: 'MIT',
      pypiPackage: 'rice-mcp',
      installCommand: 'uvx rice-mcp',
      openSourceRepo: 'https://github.com/Premchandyadav369/rice-mcp',
      url: rpcUrl,
      remotes: [
        {
          type: 'streamable-http',
          url: rpcUrl,
        },
      ],
      transport: {
        type: 'streamable-http',
        url: rpcUrl,
        endpoint: rpcUrl,
      },
      mcpServers: {
        'rice-mcp': {
          type: 'http',
          url: rpcUrl,
        },
      },
      authentication: {
        freeCommunityTools: 27,
        proCommercialTools: 30,
        oauthAuthorizationServer: `${origin}/.well-known/oauth-authorization-server`,
        scopesSupported: ['agri:read', 'weather:read', 'mandi:read', 'mcp:pro'],
      },
      capabilities: {
        tools: RICE_MCP_TOOLS.length,
        resources: RICE_MCP_RESOURCES.length,
        prompts: RICE_MCP_PROMPTS.length,
      },
      dpiAdapters: ['AgriStack-UFSI-DEPA-v1', 'ONDC-AGR10-Beckn-1.2.0', 'Verra-VM0042-CCTS', 'EU-2023-1115-EUDR'],
      standards: [
        'AgriStack/DCS-DPDP',
        'AgriStack-UFSI',
        'Verra-VM0042/CCTS',
        'ONDC-AGR10-Beckn',
        'FAO-56',
        'ICAR-CAZRI-Agrivoltaics',
        'IBM-Heron-r2-QUBO-OpenQASM3',
      ],
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
