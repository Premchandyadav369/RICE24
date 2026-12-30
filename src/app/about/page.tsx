import Link from 'next/link';
import { ArrowLeft, Cpu, GraduationCap, ShieldCheck, Sprout } from 'lucide-react';

export const metadata = {
  title: 'About RICE Bharat — Mission, Founders, Scientific Mentorship & Rural DPI',
  description:
    'About RICE Bharat (Revolution In Cultivating Excellence): building smallholder crop coordination, clean agrivoltaic energy modeling, 10 km solar cold storage, and open agricultural MCP tooling.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F2] py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0A3B1E]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to RICE Home
        </Link>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-[#0A3B1E]">
            <Sprout className="h-3.5 w-3.5" />
            <span>RICE Bharat · Revolution In Cultivating Excellence</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            Field Agronomy, 10 km Solar Cold Storage, and Direct Buyer Credit
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            RICE Bharat builds crop planning, cold-storage tracking, and direct payment software for Indian smallholders, Farmer Producer Organizations (FPOs), and institutional agricultural buyers across 15 ICAR Agro-Climatic Zones, anchored at our proving ground in Palamaner and Chittoor District, Andhra Pradesh.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>Zero Title Alienation Architecture</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Farmers retain 100% land ownership and Patta title control while pooling crop diversity, irrigation scheduling, micro-cold storage (<code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px]">e-NWR</code> / buyer PO working capital), and T+0 UPI escrow receipts through trusted FPOs.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-amber-600" />
                <span>Academic &amp; Scientific Mentorship</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Guided on agronomic and chemical science rigor by Dr. Rajarshi Sarkar (Associate Professor, Department of Chemistry, School of Advanced Sciences, VIT-AP University, Amaravati), alongside hardware-verified IBM Quantum (<code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px]">ibm_kingston</code> Heron r2) optimization research.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900">Founding Leadership</h2>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
              <li><strong>V C Premchand Yadav</strong> — Founder &amp; CEO (Product, Agri-OS Architecture, Digital Twin &amp; Open MCP)</li>
              <li><strong>P R Kiran Kumar Reddy</strong> — Co-Founder &amp; COO (Field Operations, FPO Clusters, Cold-Chain Logistics)</li>
              <li><strong>Kurapati SriHarshaVardhan</strong> — Co-Founder (Market Linkages, B2B Offtake &amp; Institutional Partnerships)</li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            <Link href="/app" className="rounded-lg bg-[#0A3B1E] px-4 py-2 font-semibold text-white hover:bg-[#082d17]">
              Launch Mobile SuperApp &amp; B2B Demo
            </Link>
            <Link href="/mcp" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50">
              <Cpu className="h-3.5 w-3.5 text-indigo-700" />
              <span>Explore RICE MCP Studio (64 Tools)</span>
            </Link>
            <Link href="/investors" className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50">
              Investor Data Room
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
