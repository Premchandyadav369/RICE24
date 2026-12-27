'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';

interface EcosystemRailItem {
  id: string;
  name: string;
  category: string;
  badge: string;
  accentBg: string;
  accentBorder: string;
  roleInRice: string;
  href: string;
  renderSvg: () => React.ReactNode;
}

const ROW_ONE_RAILS: EcosystemRailItem[] = [
  {
    id: 'ibm-quantum',
    name: 'IBM Quantum · Heron r2',
    category: '156-Qubit Superconducting QPU',
    badge: 'Job Verified',
    accentBg: 'bg-indigo-50',
    accentBorder: 'border-indigo-200',
    roleInRice:
      'Solves 12-block (60-acre) Anti-Glut Nash Crop Portfolios via p=2 QAOA on ibm_kingston Heron r2 (734 / 2,048 exact ground-state hits = 35.84%, 1,468x over random).',
    href: '/mcp',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1E1B4B" />
        <ellipse cx="16" cy="16" rx="11" ry="4.5" fill="none" stroke="#818CF8" strokeWidth="1.5" transform="rotate(28 16 16)" />
        <ellipse cx="16" cy="16" rx="11" ry="4.5" fill="none" stroke="#34D399" strokeWidth="1.5" transform="rotate(-28 16 16)" />
        <circle cx="16" cy="16" r="2.8" fill="#FFFFFF" />
        <circle cx="24" cy="11.5" r="1.5" fill="#A5B4FC" />
        <circle cx="8" cy="20.5" r="1.5" fill="#6EE7B7" />
      </svg>
    ),
  },
  {
    id: 'supabase',
    name: 'Supabase Postgres',
    category: 'ap-south-1 Mumbai + RLS',
    badge: 'AES-256-GCM',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    roleInRice:
      'Powers RICE-Bharat-OS Postgres state, Farm Khatas, OTP + PKCE OAuth 2.0 sessions sealed with AES-256-GCM + HKDF-SHA256, and pgcrypto SHA-256 audit logs.',
    href: '#workflows-supabase',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#064E3B" />
        <path d="M17.8 25.5c-.6.8-1.9.3-1.9-.7v-7.6h6.9c1.2 0 1.9 1.4 1.1 2.4l-6.1 5.9z" fill="#3ECF8E" />
        <path d="M14.2 6.5c.6-.8 1.9-.3 1.9.7v7.6H9.2c-1.2 0-1.9-1.4-1.1-2.4l6.1-5.9z" fill="#6EE7B7" fillOpacity="0.88" />
      </svg>
    ),
  },
  {
    id: 'vercel',
    name: 'Vercel Edge Runtime',
    category: 'Next.js 15 Serverless Mesh',
    badge: 'Production',
    accentBg: 'bg-slate-100',
    accentBorder: 'border-slate-300',
    roleInRice:
      'Hosts RICE 25-workspace portal, streaming AI diagnosis APIs, edge OAuth PKCE callbacks, and the stateless JSON-RPC 2.0 MCP gateway.',
    href: '#platform',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0F172A" />
        <polygon points="16,8 25.5,24 6.5,24" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'sentinel2',
    name: 'Copernicus Sentinel-2',
    category: 'ESA 10m STAC EO Telemetry',
    badge: 'Live STAC',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    roleInRice:
      'Retrieves real cloud-filtered Sentinel-2 L2A passes to compute parcel NDVI, chlorophyll vigor zones, water-stress indices, and VM0042 baseline polygons.',
    href: '/mcp',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0C4A6E" />
        <rect x="4.5" y="13" width="7" height="5.5" rx="1" fill="#38BDF8" />
        <rect x="20.5" y="13" width="7" height="5.5" rx="1" fill="#38BDF8" />
        <rect x="13" y="11.5" width="6" height="8.5" rx="1.5" fill="#F8FAFC" />
        <path d="M11.5 23.5c2.6 2 6.4 2 9 0" fill="none" stroke="#7DD3FC" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M13.5 21.3c1.5 1.1 3.5 1.1 5 0" fill="none" stroke="#BAE6FD" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'mcp-protocol',
    name: 'Model Context Protocol',
    category: '56 Tools · 6 Resources · RPC',
    badge: 'Open MIT',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    roleInRice:
      'Exposes deterministic ICAR NPK math, FAO-56 irrigation, CIB&RC safety checks, ONDC order builders, and QUBO solvers to Claude Desktop, Cursor, and WhatsApp agents.',
    href: '/mcp',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#071D12" />
        <circle cx="9.5" cy="11" r="2.6" fill="#34D399" />
        <circle cx="22.5" cy="11" r="2.6" fill="#FBBF24" />
        <circle cx="16" cy="22" r="2.6" fill="#38BDF8" />
        <path d="M11.6 12.6L14.8 19.6M20.4 12.6L17.2 19.6M12.2 11h7.6" stroke="#A7F3D0" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'google-maps-earth',
    name: 'Google Maps & Places',
    category: 'Parcel Plotter & OSRM Routes',
    badge: 'Spatial Geo',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-200',
    roleInRice:
      'Delivers polygon acre measurement, 15-zone India geo-boundaries, and road-distance haulage matrices into APMC mandis & 10 km micro-cold hubs.',
    href: '/digital-twin',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1E293B" />
        <path d="M16 6.5c-3.8 0-6.8 3-6.8 6.8 0 4.9 6.8 12.2 6.8 12.2s6.8-7.3 6.8-12.2c0-3.8-3-6.8-6.8-6.8z" fill="#34D399" />
        <path d="M16 6.5v19s6.8-7.3 6.8-12.2c0-3.8-3-6.8-6.8-6.8z" fill="#38BDF8" />
        <circle cx="16" cy="13.2" r="2.6" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'nasa-openmeteo',
    name: 'NASA POWER · Open-Meteo',
    category: 'Solar GHI & FAO-56 ET0',
    badge: 'Live Weather',
    accentBg: 'bg-orange-50',
    accentBorder: 'border-orange-200',
    roleInRice:
      'Streams real-time irradiance (kWh/m2/day), VPD humidity deficits, wind drift alerts for spraying, and rainfall anomaly triggers for parametric crop insurance.',
    href: '#platform',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#7C2D12" />
        <circle cx="16" cy="14" r="4.5" fill="#FBBF24" />
        <path d="M16 6v2.2M16 20v2M8 14h2.2M21.8 14H24M10.4 8.4l1.5 1.5M20.1 18.1l1.5 1.5M21.6 8.4l-1.5 1.5M11.9 18.1l-1.5 1.5" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M7.5 23.5c2.8-2 5.2-2 8.5 0s5.7 2 8.5 0" fill="none" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'gemini-genkit',
    name: 'Gemini AI & Genkit',
    category: 'Telugu / Hindi Voice + Leaf Vision',
    badge: 'Multimodal',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    roleInRice:
      'Interprets farmer voice queries across Indian dialects and triages leaf blast/blight photos, always passing recommendations through deterministic ICAR & CIB&RC guards.',
    href: '#platform',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#172554" />
        <path d="M16 6.2c1.1 5.5 4.3 8.7 9.8 9.8-5.5 1.1-8.7 4.3-9.8 9.8-1.1-5.5-4.3-8.7-9.8-9.8 5.5-1.1 8.7-4.3 9.8-9.8z" fill="#60A5FA" />
        <circle cx="22.8" cy="9.2" r="1.4" fill="#A7F3D0" />
      </svg>
    ),
  },
];

const ROW_TWO_RAILS: EcosystemRailItem[] = [
  {
    id: 'agristack-ufsi',
    name: 'AgriStack UFSI / DEPA',
    category: 'Farmer Registry & Crop Survey',
    badge: 'India DPI',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    roleInRice:
      'Generates interoperable consent-first Farmer ID records, parcel survey metadata, and Digital Crop Survey (DCS) audit exports without touching farmer land title.',
    href: '#india-revolution',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0A3B1E" />
        <rect x="7" y="7" width="18" height="18" rx="3" fill="none" stroke="#6EE7B7" strokeWidth="1.4" strokeDasharray="3 2" />
        <path d="M16 22V10.5M16 14l-3.5-2.5M16 14l3.5-2.5M16 18l-3.5-2.5M16 18l3.5-2.5" stroke="#FBBF24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'ondc-agr10',
    name: 'ONDC AGR10 · e-NAM',
    category: 'Direct FPO & Institutional Trade',
    badge: 'Beckn 1.2',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    roleInRice:
      'Builds Beckn AGR10 discovery payloads and compares regional e-NAM / APMC mandis on net profit after transport freight and ambient vs micro-cold Q10 decay.',
    href: '#platform',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#0F172A" />
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="#38BDF8" strokeWidth="2" />
        <path d="M11 16.5l3.2 3.2 6.8-7" fill="none" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM Agrivoltaics',
    category: '6 MW / 600-Ac Clean Power',
    badge: 'Solar + Crop',
    accentBg: 'bg-amber-50',
    accentBorder: 'border-amber-200',
    roleInRice:
      'Models elevated bifacial solar shading (LER >= 1.35x) cutting crop heat stress & soil evaporation by 30-50% while generating feeder export & cold-room power.',
    href: '/digital-twin',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#78350F" />
        <polygon points="8,11 24,11 26,18 6,18" fill="#0EA5E9" stroke="#FDE68A" strokeWidth="1.3" />
        <path d="M16 11v7M11 14.5h10M16 18v7" stroke="#FDE68A" strokeWidth="1.3" />
        <path d="M12.5 24.5c1.5-2.5 5.5-2.5 7 0" fill="none" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'icar-cazri',
    name: 'ICAR · SoilGrids ISRIC',
    category: '15 Agro-Climatic Zones',
    badge: 'Stoichiometry',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    roleInRice:
      'Translates lab or estimated SoilGrids pH, OC%, and N-P-K into exact 50 kg Urea, DAP, MOP, and SSP bag prescriptions with DAP nitrogen-credit deductions.',
    href: '#india-revolution',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#14532D" />
        <path d="M9.5 11.5h13M9.5 16h13M9.5 20.5h13" stroke="#A7F3D0" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="13" cy="11.5" r="2.1" fill="#FBBF24" />
        <circle cx="20" cy="16" r="2.1" fill="#34D399" />
        <circle cx="15" cy="20.5" r="2.1" fill="#38BDF8" />
      </svg>
    ),
  },
  {
    id: 'cibrc-safety',
    name: 'CIB&RC Compliance Gate',
    category: 'Export Zero-MRL Protection',
    badge: 'Safety Gate',
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-200',
    roleInRice:
      'Enforces a hard deterministic chemical blocklist preventing restricted molecules (Monocrotophos, Carbofuran, Paraquat) from ever entering spray advisories.',
    href: '#platform',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#4C0519" />
        <path d="M16 6.5l8 3.2v5.8c0 5-3.4 9.1-8 10.5-4.6-1.4-8-5.5-8-10.5V9.7l8-3.2z" fill="#10B981" />
        <path d="M12.5 16.2l2.3 2.4 4.8-5" fill="none" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'verra-vm0042',
    name: 'Verra VM0042 & CCTS',
    category: 'AWD Methane & SOC Carbon dMRV',
    badge: 'Carbon Ledger',
    accentBg: 'bg-indigo-50',
    accentBorder: 'border-indigo-200',
    roleInRice:
      'Audits Alternate Wetting & Drying (AWD) methane cuts and regenerative SOC accretion for pooled FPO carbon credit blocks alongside crop & solar income.',
    href: '#investor-room',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1E1B4B" />
        <polygon points="16,6.5 24,11 24,21 16,25.5 8,21 8,11" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
        <text x="16" y="19" textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontWeight="800" fontFamily="monospace">CO2</text>
      </svg>
    ),
  },
  {
    id: 'wdra-upi',
    name: 'WDRA e-NWR & UPI T+0',
    category: 'Cold Warehouse Receipt Credit',
    badge: 'T+0 Escrow',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-200',
    roleInRice:
      'Enables distressed-harvest deferral via solar micro-cold holding, electronic Negotiable Warehouse Receipts (e-NWR), and deterministic T+0 trust payouts.',
    href: '#investor-room',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#064E3B" />
        <rect x="7" y="10" width="18" height="13" rx="2.5" fill="none" stroke="#6EE7B7" strokeWidth="1.7" />
        <text x="16" y="19.5" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="800" fontFamily="sans-serif">₹</text>
      </svg>
    ),
  },
  {
    id: 'eu-eudr',
    name: 'EU EUDR (2023/1115)',
    category: 'Zero-Deforestation GeoJSON',
    badge: 'Export Pass',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-200',
    roleInRice:
      'Checks parcel boundary coordinates against Dec 31, 2020 deforestation cutoff rules so Indian FPO spice, coffee, and mango clusters command premium EU pricing.',
    href: '/mcp',
    renderSvg: () => (
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#1E3A8A" />
        <circle cx="16" cy="16" r="8.2" fill="none" stroke="#93C5FD" strokeWidth="1.5" />
        <ellipse cx="16" cy="16" rx="4" ry="8.2" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        <line x1="8" y1="16" x2="24" y2="16" stroke="#93C5FD" strokeWidth="1.2" />
        <circle cx="22.5" cy="9.5" r="3" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>
    ),
  },
];

export function EcosystemMarquee({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState<EcosystemRailItem>(ROW_ONE_RAILS[0]);

  const renderCard = (item: EcosystemRailItem, keyPrefix: string) => {
    const isActive = selected.id === item.id;
    return (
      <button
        key={`${keyPrefix}-${item.id}`}
        type="button"
        onClick={() => setSelected(item)}
        className={`group/pill mx-2 flex min-w-[238px] cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
          isActive
            ? 'border-[#0A3B1E] bg-white shadow-sm ring-1 ring-emerald-700/20'
            : `${item.accentBorder} bg-white/95 hover:border-emerald-400`
        }`}
      >
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accentBg}`}>
          {item.renderSvg()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-xs font-extrabold text-slate-900">{item.name}</span>
            <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-700">
              {item.badge}
            </span>
          </div>
          <div className="truncate text-[10.5px] font-medium text-slate-500">{item.category}</div>
        </div>
      </button>
    );
  };

  return (
    <section
      aria-label="Ecosystem Protocols, Compute Rails and Telemetry Integrations"
      className={`border-b border-slate-200/80 bg-[#FAF8F2] ${compact ? 'py-7' : 'py-10'} overflow-hidden`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <Sparkles className="h-3 w-3" />
              Infrastructure, Protocols &amp; Public DPI Mesh
            </span>
            <span className="hidden text-xs text-slate-500 sm:inline">
              Hover to pause · Click any stack card to inspect its live role in RICE
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-600">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
            16 Integrated Compute, Satellite &amp; Agri-DPI Rails
          </span>
        </div>
      </div>

      {/* Dual-Track Seamless Horizontal Marquee */}
      <div className="rice-marquee-group relative mt-5 space-y-3">
        {/* Left/Right Gradient Fade Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#FAF8F2] to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#FAF8F2] to-transparent sm:w-24" />

        {/* Track 1: Gliding Left */}
        <div className="overflow-hidden py-0.5">
          <div className="rice-marquee-track-left">
            <div className="flex shrink-0 items-center">
              {ROW_ONE_RAILS.map((item) => renderCard(item, 'r1a'))}
            </div>
            <div className="flex shrink-0 items-center" aria-hidden="true">
              {ROW_ONE_RAILS.map((item) => renderCard(item, 'r1b'))}
            </div>
          </div>
        </div>

        {/* Track 2: Gliding Right */}
        <div className="overflow-hidden py-0.5">
          <div className="rice-marquee-track-right">
            <div className="flex shrink-0 items-center">
              {ROW_TWO_RAILS.map((item) => renderCard(item, 'r2a'))}
            </div>
            <div className="flex shrink-0 items-center" aria-hidden="true">
              {ROW_TWO_RAILS.map((item) => renderCard(item, 'r2b'))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Selected Integration Readout */}
      <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${selected.accentBg}`}>
              {selected.renderSvg()}
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-slate-900">{selected.name}: </span>
              <span className="text-slate-600">{selected.roleInRice}</span>
            </div>
          </div>
          {selected.href.startsWith('/') ? (
            <Link
              href={selected.href}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A3B1E] px-2.5 py-1 font-mono text-[11px] font-bold text-white hover:bg-[#082d17]"
            >
              Inspect Live
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <a
              href={selected.href}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-800 hover:bg-slate-100"
            >
              Jump to Stack
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
