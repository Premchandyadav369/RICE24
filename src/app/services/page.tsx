import Link from 'next/link';
import { ArrowLeft, Cpu, Landmark, Smartphone } from 'lucide-react';
import ProductsServicesSection from '@/components/sections/products-services-section';
import { StartupOffersSection } from '@/components/sections/startup-offers-section';

export const metadata = {
  title: 'Our Services — RICE Bharat Agritech Field, Cold Storage, CHC Fleet & B2B Trade',
  description:
    'Explore all 8 core RICE Bharat services: 10 km solar cold rooms, WDRA silos, 10L bio-drones, 45HP tractors, 70% e-NWR working capital, shared reefers, bulk inputs, and 70-tool MCP APIs.',
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2]">
      <div className="border-b border-amber-200/70 bg-white/90 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs sm:px-6">
          <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#0A3B1E]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to RICE Home
          </Link>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-slate-600">
            <Link href="/app" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Smartphone className="h-3.5 w-3.5 text-emerald-700" />
              Mobile SuperApp
            </Link>
            <Link href="/mcp" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Cpu className="h-3.5 w-3.5 text-indigo-700" />
              RICE MCP Studio (70)
            </Link>
            <Link href="/investors" className="inline-flex items-center gap-1 font-semibold text-[#0A3B1E] hover:underline">
              <Landmark className="h-3.5 w-3.5 text-amber-600" />
              Investor Data Room
            </Link>
          </div>
        </div>
      </div>

      <ProductsServicesSection standalone />
      <StartupOffersSection />
    </div>
  );
}
