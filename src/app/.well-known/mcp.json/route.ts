import { NextResponse } from 'next/server';
import { RICE_MCP_PROMPTS, RICE_MCP_RESOURCES, RICE_MCP_TOOLS } from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  return NextResponse.json({
    $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
    schema: 'https://modelcontextprotocol.io/discovery/v1',
    name: 'io.github.premchandyadav369/rice-mcp',
    displayName: 'RICE Open Agriculture & Clean Energy MCP',
    version: '1.2.0',
    protocolVersion: '2024-11-05',
    license: 'MIT',
    pypiPackage: 'rice-mcp',
    installCommand: 'uvx rice-mcp',
    openSourceRepo: 'https://github.com/Premchandyadav369/rice-mcp',
    transport: {
      type: 'http-jsonrpc',
      endpoint: `${origin}/api/rice-mcp/rpc`,
    },
    capabilities: {
      tools: RICE_MCP_TOOLS.length,
      resources: RICE_MCP_RESOURCES.length,
      prompts: RICE_MCP_PROMPTS.length,
    },
    dpiAdapters: ['AgriStack-UFSI-DEPA-v1', 'ONDC-AGR10-Beckn-1.2.0', 'Verra-VM0042-CCTS', 'EU-2023-1115-EUDR'],
    standards: ['AgriStack/DCS-DPDP', 'AgriStack-UFSI', 'Verra-VM0042/CCTS', 'ONDC-AGR10-Beckn', 'FAO-56', 'ICAR-CAZRI-Agrivoltaics', 'IBM-Heron-r2-QUBO-OpenQASM3'],
  });
}
