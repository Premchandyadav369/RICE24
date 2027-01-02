import RiceMcpStudio from '@/components/sections/rice-mcp-studio';

export const metadata = {
  title: 'RICE MCP — Open Agricultural Intelligence Studio & JSON-RPC Gateway',
  description:
    'Interactive RICE MCP Studio integrating Premchandyadav369/rice-mcp: 68 MCP tools (incl. 28 AP AI Living Labs RTGS AWARE/RWSOne/PGRS + Clean Room APIs, 4 Multi-Physics & Monte Carlo Simulators, FAO-56 global benchmarks, OGC GeoJSON/EUDR, ISOBUS VRA, PlantVillage + IP102, IoT VPD/VRA, Parametric Insurance & SVG Plotters).',
};

export default function McpStudioPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2]">
      <RiceMcpStudio />
    </div>
  );
}
