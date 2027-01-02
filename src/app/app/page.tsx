import Link from 'next/link';
import { ArrowLeft, Compass, Cpu, TrendingUp } from 'lucide-react';
import MobileSuperAppDemo from '@/components/sections/mobile-superapp-demo';
import { MultiPhysicsSimulators } from '@/components/sections/multi-physics-simulators';

export const metadata = {
  title: 'RICE Pocket SuperApp & B2B Enterprise Terminal — Interactive Mobile Demo',
  description:
    'Live interactive dual-mode mobile simulator for RICE: Farmer Pocket SuperApp (Leaf AI Doctor, Khata, 70% WHR Credit, CHC Drone Dispatch, Live Sim Lab) synced end-to-end with the B2B FPO & Buyer Enterprise Terminal.',
};

export default function MobileSuperAppPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2]">
      <div className="border-b border-amber-200/70 bg-white/90 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#0A3B1E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to RICE Home
          </Link>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-slate-600">
            <Link href="/digital-twin" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Compass className="h-3.5 w-3.5 text-emerald-700" />
              6-Reality Digital Twin
            </Link>
            <Link href="/mcp" className="inline-flex items-center gap-1 hover:text-[#0A3B1E]">
              <Cpu className="h-3.5 w-3.5 text-indigo-700" />
              RICE MCP Studio (70)
            </Link>
            <Link href="/investors" className="inline-flex items-center gap-1 font-semibold text-[#0A3B1E] hover:underline">
              <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
              Investor Data Room
            </Link>
          </div>
        </div>
      </div>

      <MobileSuperAppDemo variant="page" />

      <div id="app-full-simulators" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <MultiPhysicsSimulators />
      </div>
    </div>
  );
}
