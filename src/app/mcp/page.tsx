import RiceMcpStudio from '@/components/sections/rice-mcp-studio';

export const metadata = {
  title: 'RICE MCP — Open Agricultural Intelligence Studio & JSON-RPC Gateway',
  description:
    'Interactive RICE MCP Studio integrating Premchandyadav369/rice-mcp: 57 MCP tools (incl. PlantVillage + IP102 pest/leaf vision, IoT VPD/VRA, EUDR, Parametric Insurance & SVG Visual Plotters), resources, prompts, Sentinel-2 STAC, FAO-56 irrigation, ICAR fertilizer bags, Q10 mandi routing & AgriBench.',
};

export default function McpStudioPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2]">
      <RiceMcpStudio />
    </div>
  );
}
