import RiceMcpStudio from '@/components/sections/rice-mcp-studio';

export const metadata = {
  title: 'RICE MCP — Open Agricultural Intelligence Studio & JSON-RPC Gateway',
  description:
    'Interactive RICE MCP Studio integrating Premchandyadav369/rice-mcp: 60 MCP tools (FAO-56 global benchmarks, OGC GeoJSON/EUDR, ISOBUS VRA, PlantVillage + IP102 pest vision, IoT VPD/VRA, Parametric Insurance & SVG Plotters), resources, prompts, Sentinel-2 STAC, ICAR bags, Q10 mandi routing & 15/15 AgriBench.',
};

export default function McpStudioPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2]">
      <RiceMcpStudio />
    </div>
  );
}
