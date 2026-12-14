import { NextResponse } from 'next/server';
import { RICE_MCP_PROMPTS, RICE_MCP_RESOURCES, RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  return NextResponse.json({
    schema: 'https://modelcontextprotocol.io/discovery/v1',
    name: 'rice-agriculture-mcp',
    displayName: 'RICE Open Agriculture & Clean Energy MCP',
    version: '1.2.0',
    protocolVersion: '2024-11-05',
    transport: {
      type: 'http-jsonrpc',
      endpoint: `${origin}/api/rice-mcp/rpc`,
    },
    capabilities: {
      tools: RICE_MCP_TOOLS.length,
      resources: RICE_MCP_RESOURCES.length,
      prompts: RICE_MCP_PROMPTS.length,
    },
    standards: ['AgriStack/DCS-DPDP', 'Verra-VM0042/CCTS', 'ONDC-AGR10-Beckn', 'FAO-56', 'ICAR-CAZRI-Agrivoltaics'],
  });
}
