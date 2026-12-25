import RiceMcpStudio from '@/components/sections/rice-mcp-studio';

export const metadata = {
  title: 'RICE MCP — Open Agricultural Intelligence Studio & JSON-RPC Gateway',
  description:
    'Interactive RICE MCP Studio integrating Premchandyadav369/rice-mcp: 52 MCP tools (incl. PlantVillage + IP102 pest/leaf vision, IoT VPD/VRA, EUDR, Parametric Insurance & SVG Visual Plotters), 6 resources, 6 prompts, Sentinel-2 STAC, FAO-56 irrigation, ICAR fertilizer bags, Q10 mandi routing & AgriBench.',
};

export default function McpStudioPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F2]">
      <RiceMcpStudio />
    </main>
  );
}
