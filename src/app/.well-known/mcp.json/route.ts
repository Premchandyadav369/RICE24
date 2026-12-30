import { NextResponse } from 'next/server';
import { FREE_COMMUNITY_TOOLS } from '@/lib/mcp-license';
import { RICE_MCP_PROMPTS, RICE_MCP_RESOURCES, RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const rpcUrl = `${origin}/api/rice-mcp/rpc`;
  const freeCount = FREE_COMMUNITY_TOOLS.size;
  const proCount = Math.max(0, RICE_MCP_TOOLS.length - freeCount);

  return NextResponse.json(
    {
      $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
      schema: 'https://modelcontextprotocol.io/discovery/v1',
      name: 'io.github.premchandyadav369/rice-mcp',
      displayName: 'RICE Open Agriculture & Clean Energy MCP',
      description: `Open-Core ${RICE_MCP_TOOLS.length}-tool Model Context Protocol server for global FAO-56 agronomy, live AGMARKNET mandi pricing, Sentinel-2 telemetry, ISOBUS VRA prescriptions, OGC GeoJSON / EU EUDR TRACES exports, solar agrivoltaics, and anti-glut game-theoretic optimization.`,
      version: '1.3.0',
      protocolVersion: '2025-03-26',
      supportedProtocolVersions: ['2025-11-25', '2025-03-26', '2024-11-05'],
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
        corsEnabled: true,
      },
      mcpServers: {
        'rice-mcp': {
          type: 'http',
          url: rpcUrl,
        },
      },
      authentication: {
        freeCommunityTools: freeCount,
        proCommercialTools: proCount,
        oauthAuthorizationServer: `${origin}/.well-known/oauth-authorization-server`,
        scopesSupported: ['agri:read', 'weather:read', 'mandi:read', 'mcp:pro'],
      },
      capabilities: {
        tools: RICE_MCP_TOOLS.length,
        resources: RICE_MCP_RESOURCES.length,
        resourceTemplates: 3,
        prompts: RICE_MCP_PROMPTS.length,
      },
      dpiAdapters: ['AgriStack-UFSI-DEPA-v1', 'ONDC-AGR10-Beckn-1.2.0', 'Verra-VM0042-CCTS', 'EU-2023-1115-EUDR'],
      standards: [
        'OGC-GeoJSON-RFC7946',
        'ISO-11783-ISOBUS-VRA',
        'FAO-56-Penman-Monteith',
        'FAO-33-Water-Yield',
        'EU-2023-1115-EUDR',
        'AgriStack/DCS-DPDP',
        'AgriStack-UFSI',
        'Verra-VM0042/CCTS',
        'ONDC-AGR10-Beckn',
        'ICAR-CAZRI-Agrivoltaics',
        'IBM-Heron-r2-QUBO-OpenQASM3',
      ],
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
