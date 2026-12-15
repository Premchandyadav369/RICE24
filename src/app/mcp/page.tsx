import RiceMcpStudio from '@/components/sections/rice-mcp-studio';

export const metadata = {
  title: 'RICE MCP — Open Agricultural Intelligence Studio & JSON-RPC Gateway',
  description:
    'Interactive RICE MCP Studio integrating Premchandyadav369/rice-mcp: 41 MCP tools, 5 resources, 5 prompts, Sentinel-2 STAC, FAO-56 irrigation, ICAR fertilizer bags, Q10 mandi routing & AgriBench.',
};

export default function McpStudioPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F2]">
      <RiceMcpStudio />
    </main>
  );
}
