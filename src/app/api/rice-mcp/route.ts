import { NextRequest, NextResponse } from 'next/server';
import { FREE_COMMUNITY_TOOLS } from '@/lib/mcp-license';
import { getEnvKey } from '@/lib/env';
import { hydrateStoreFromSupabase } from '@/lib/rice-persistent-store';
import {
  RICE_MCP_PROMPTS,
  RICE_MCP_RESOURCES,
  RICE_MCP_TOOLS,
  callUpstreamOrServerless,
  getPromptPayload,
  getResourcePayload,
  runAgriBenchServerless,
} from '@/lib/rice-mcp-engine';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');
  const resourceUri = searchParams.get('resource');
  const promptName = searchParams.get('prompt');
  const upstreamUrl = getEnvKey('RICE_MCP_URL').replace(/\/+$/, '');

  if (promptName) {
    const promptData = getPromptPayload(promptName);
    if (!promptData) {
      return NextResponse.json({ error: `Unknown MCP prompt: ${promptName}` }, { status: 404 });
    }
    return NextResponse.json({ name: promptName, prompt: promptData });
  }

  if (action === 'agribench') {
    if (upstreamUrl) {
      try {
        const res = await fetch(`${upstreamUrl}/api/agribench/run`, { signal: AbortSignal.timeout(10000) });
        if (res.ok) {
          const upstreamReport = await res.json();
          return NextResponse.json({ engine: 'rice-mcp-upstream', report: upstreamReport });
        }
      } catch {
        // Fallback to serverless AgriBench checks below
      }
    }
    const report = await runAgriBenchServerless();
    return NextResponse.json({ engine: 'nextjs-serverless-mirror', report });
  }

  if (resourceUri) {
    const payload = getResourcePayload(resourceUri);
    if (!payload) {
      return NextResponse.json({ error: `Unknown MCP resource URI: ${resourceUri}` }, { status: 404 });
    }
    return NextResponse.json({ uri: resourceUri, data: payload });
  }

  let upstreamHealthy = false;
  if (upstreamUrl) {
    try {
      const h = await fetch(`${upstreamUrl}/health`, { signal: AbortSignal.timeout(3000) });
      upstreamHealthy = h.ok;
    } catch {
      upstreamHealthy = false;
    }
  }

  return NextResponse.json({
    service: 'rice-mcp-studio-gateway',
    version: '1.3.0',
    protocol_versions: ['2025-11-25', '2025-03-26', '2024-11-05'],
    engine: upstreamHealthy ? 'rice-mcp-upstream' : 'nextjs-serverless-mirror',
    upstream_configured: Boolean(upstreamUrl),
    upstream_healthy: upstreamHealthy,
    tools_count: RICE_MCP_TOOLS.length,
    free_tools_count: FREE_COMMUNITY_TOOLS.size,
    pro_tools_count: Math.max(0, RICE_MCP_TOOLS.length - FREE_COMMUNITY_TOOLS.size),
    resources_count: RICE_MCP_RESOURCES.length,
    resource_templates_count: 3,
    prompts_count: RICE_MCP_PROMPTS.length,
    tools: RICE_MCP_TOOLS,
    resources: RICE_MCP_RESOURCES,
    prompts: RICE_MCP_PROMPTS,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { tool?: unknown; args?: unknown };
    const tool = typeof body.tool === 'string' ? body.tool.trim() : '';
    if (!tool) {
      return NextResponse.json({ error: 'Missing required string field `tool`.' }, { status: 400 });
    }
    const args =
      body.args && typeof body.args === 'object' && !Array.isArray(body.args)
        ? (body.args as Record<string, unknown>)
        : {};

    await hydrateStoreFromSupabase();
    const result = await callUpstreamOrServerless(tool, args);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to execute MCP tool.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
