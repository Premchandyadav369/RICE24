'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react';

interface EcosystemRailItem {
  id: string;
  name: string;
  category: string;
  badge: string;
  logoPath: string;
  wideLogo?: boolean;
  roleInRice: string;
  href: string;
}

const ROW_ONE_RAILS: EcosystemRailItem[] = [
  {
    id: 'ibm',
    name: 'IBM Quantum · Heron r2',
    category: '156-Qubit Superconducting QPU',
    badge: 'Live Verified',
    logoPath: '/brands/ibm.svg',
    wideLogo: true,
    roleInRice:
      'Executed 12-block (60-acre) Anti-Glut Nash Crop Portfolio p=2 QAOA on ibm_kingston (734 / 2,048 exact ground-state hits = 35.84%).',
    href: '/mcp',
  },
  {
    id: 'qiskit',
    name: 'Qiskit Runtime',
    category: 'OpenQASM 3.0 & SamplerV2',
    badge: 'ISA Native',
    logoPath: '/brands/qiskit.svg',
    roleInRice:
      'Transpiles 12-qubit RICE Ising Hamiltonians onto cz/rx/rz/sx Heron r2 basis gates with XpXm dynamical decoupling.',
    href: '/mcp',
  },
  {
    id: 'supabase',
    name: 'Supabase',
    category: 'Mumbai Postgres + OTP / PKCE OAuth',
    badge: 'AES-256-GCM',
    logoPath: '/brands/supabase.svg',
    roleInRice:
      'Hosts RICE-Bharat-OS database, Farm Khatas, 213-country OTP/PKCE sessions sealed with AES-256-GCM + HKDF-SHA256, and RLS audit logs.',
    href: '#workflows-supabase',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'pgcrypto & Relational Farm Core',
    badge: 'ap-south-1',
    logoPath: '/brands/postgresql.svg',
    roleInRice:
      'Stores deterministic soil reports, block equity splits, carbon dMRV baselines, and transactional webhook logs.',
    href: '#workflows-supabase',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Global Edge & Fluid Serverless',
    badge: 'Production',
    logoPath: '/brands/vercel.svg',
    roleInRice:
      'Runs the 25-workspace Next.js 15 app, encrypted OAuth callbacks, and JSON-RPC 2.0 agricultural MCP edge gateway.',
    href: '#platform',
  },
  {
    id: 'nextjs',
    name: 'Next.js 15',
    category: 'App Router & Streaming UI',
    badge: 'React 19',
    logoPath: '/brands/nextdotjs.svg',
    roleInRice:
      'Powers interactive SSR data rooms, multilingual English/Telugu switching, Recharts analytics, and the Digital Twin canvas.',
    href: '/digital-twin',
  },
  {
    id: 'mcp',
    name: 'Model Context Protocol',
    category: '64 Tools · 6 Resources · 6 Prompts',
    badge: 'Open MIT',
    logoPath: '/brands/modelcontextprotocol.svg',
    roleInRice:
      'Standardized MCP schema allowing external AI assistants to execute audited ICAR NPK, FAO-56, mandi net-profit, and QUBO solvers.',
    href: '/mcp',
  },
  {
    id: 'anthropic',
    name: 'Anthropic MCP Client Spec',
    category: 'Structured Agentic Tooling',
    badge: 'JSON-RPC 2.0',
    logoPath: '/brands/anthropic.svg',
    roleInRice:
      'Enforces strict ToolEnvelope provenance, confidence scoring, and deterministic citations on every agricultural output.',
    href: '/mcp',
  },
  {
    id: 'python',
    name: 'Python & PyPI (rice-mcp)',
    category: 'Scientific Compute & uvx Server',
    badge: 'PyPI OSS',
    logoPath: '/brands/python.svg',
    roleInRice:
      'Powers our open-source Python MCP package and agridatakit scientific plotting library installable via uvx rice-mcp.',
    href: '/mcp',
  },
  {
    id: 'fastapi',
    name: 'FastAPI (rice-web)',
    category: 'Open Python Telemetry Server',
    badge: 'REST + SSE',
    logoPath: '/brands/fastapi.svg',
    roleInRice:
      'Serves self-hostable local MCP, Swagger docs, WhatsApp webhook verification, and vector SVG chart endpoints.',
    href: '/mcp',
  },
  {
    id: 'pypi',
    name: 'PyPI Package Index',
    category: 'Open-Core Distribution',
    badge: 'MIT License',
    logoPath: '/brands/pypi.svg',
    roleInRice:
      'Publishes RICE agricultural tools, vector charting helpers, and CLI endpoints for researchers and FPO engineers worldwide.',
    href: '/mcp',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Network',
    category: 'Edge DNS & Rural CDN Cache',
    badge: 'Low Latency',
    logoPath: '/brands/cloudflare.svg',
    roleInRice:
      'Keeps offline-first farmer PWAs, vector country flags, and field charts crisp on low-bandwidth 3G rural phones.',
    href: '#platform',
  },
  {
    id: 'huggingface',
    name: 'Hugging Face Weights',
    category: 'PlantVillage & IP102 Taxonomies',
    badge: 'Open ML',
    logoPath: '/brands/huggingface.svg',
    roleInRice:
      'Informs multi-crop foliar lesion and pest reference classes checked deterministically against CIB&RC banned lists.',
    href: '/mcp',
  },
];

const ROW_TWO_RAILS: EcosystemRailItem[] = [
  {
    id: 'digitalindia',
    name: 'Digital India · AgriStack DPI',
    category: 'UFSI / DEPA & Farmer Registry',
    badge: 'India DPI',
    logoPath: '/brands/digitalindia.svg',
    wideLogo: true,
    roleInRice:
      'Aligns consent-first UFSI parcel digests, Digital Crop Survey bundles, and ULI/KCC credit portability without touching land title.',
    href: '#india-revolution',
  },
  {
    id: 'leaflet',
    name: 'Leaflet Vector GIS',
    category: 'All-India 15-Zone Atlas Engine',
    badge: 'Spatial UI',
    logoPath: '/brands/leaflet.svg',
    roleInRice:
      'Renders interactive multi-state district cluster layers, catchment polygons, and mandi corridors across India.',
    href: '#india-revolution',
  },
  {
    id: 'googlemaps',
    name: 'Google Maps Platform',
    category: 'Places, Geocoding & Mandi Routing',
    badge: 'Live Geo',
    logoPath: '/brands/googlemaps.svg',
    roleInRice:
      'Resolves village centroids, nearby APMC mandis, packhouse road corridors, and hyperlocal farm elevation/weather layers.',
    href: '/digital-twin',
  },
  {
    id: 'googleearth',
    name: 'Google Earth / Satellite',
    category: 'Parcel Boundary & Acre Mapping',
    badge: '10m Plotter',
    logoPath: '/brands/googleearth.svg',
    roleInRice:
      'Enables interactive field boundary drawing and area calculation across all 15 Indian ICAR agro-climatic zones.',
    href: '#india-revolution',
  },
  {
    id: 'googlegemini',
    name: 'Google Gemini & Genkit',
    category: 'Voice Advisory & Leaf Pathology',
    badge: 'Multimodal',
    logoPath: '/brands/googlegemini.svg',
    roleInRice:
      'Translates spoken Telugu/Hindi crop questions and diseased leaf images, gated by hard CIB&RC banned-chemical checks.',
    href: '#platform',
  },
  {
    id: 'googlecloud',
    name: 'Google Cloud & Earth Engine',
    category: 'Geospatial & AI Inference Mesh',
    badge: 'Cloud Infra',
    logoPath: '/brands/googlecloud.svg',
    roleInRice:
      'Supports AI inference orchestration and regional satellite ingestion pipelines across multi-state FPO deployments.',
    href: '#platform',
  },
  {
    id: 'nasa',
    name: 'NASA POWER Telemetry',
    category: 'Solar Irradiance (GHI) & Agro-Climate',
    badge: 'Live API',
    logoPath: '/brands/nasa.svg',
    roleInRice:
      'Supplies real-time solar irradiance for Agrivoltaic 6 MW sizing and heatwave thresholds for parametric insurance payouts.',
    href: '/mcp',
  },
  {
    id: 'openstreetmap',
    name: 'OpenStreetMap & OSRM',
    category: 'Toll-Free Cold-Chain Isochrones',
    badge: 'Zero-Cost Map',
    logoPath: '/brands/openstreetmap.svg',
    roleInRice:
      'Computes true farm-to-mandi transit times and 10 km micro-cold hub reachability across rural district road networks.',
    href: '/mcp',
  },
  {
    id: 'upi',
    name: 'NPCI UPI T+0 Rails',
    category: 'Instant Farmer & Trust Payouts',
    badge: 'T+0 Escrow',
    logoPath: '/brands/upi.svg',
    wideLogo: true,
    roleInRice:
      'Settles harvest proceeds, cold-storage e-NWR advances, and parametric dry-spell claims without middleman delays.',
    href: '#investor-room',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Rural Webhook',
    category: 'Voice & Photo FPO Dispatch',
    badge: 'Bot Active',
    logoPath: '/brands/whatsapp.svg',
    roleInRice:
      'Delivers spray-window advisories, mandi arbitrage alerts, and leaf diagnosis straight into low-bandwidth rural phones.',
    href: '#platform',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Strict Provenance Schemas',
    badge: 'Type-Safe',
    logoPath: '/brands/typescript.svg',
    roleInRice:
      'Guarantees zero schema drift between MCP tool outputs, QUBO matrices, Supabase RLS contracts, and frontend charts.',
    href: '/mcp',
  },
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    category: 'Accessible Bilingual EN / తెలుగు UI',
    badge: 'Responsive',
    logoPath: '/brands/tailwindcss.svg',
    roleInRice:
      'Delivers legible, high-contrast vernacular farmer consoles across 360px smartphones and desktop investor dashboards.',
    href: '#platform',
  },
  {
    id: 'github',
    name: 'GitHub Open Source',
    category: 'Premchandyadav369/rice-mcp & RICE24',
    badge: 'CI Verified',
    logoPath: '/brands/github.svg',
    roleInRice:
      'Hosts versioned releases, automated AgriBench tests, and reproducible civic-agritech infrastructure openly.',
    href: 'https://github.com/Premchandyadav369/rice-mcp',
  },
  {
    id: 'apgov',
    name: 'Government of Andhra Pradesh · AI Living Labs',
    category: 'RTGS AWARE · RWSOne · PGRS',
    badge: '28 RTGS APIs',
    logoPath: '/brands/apgov.png',
    roleInRice:
      'Streams district and mandal groundwater, rainfall, solar, wind, aerosol, PGRS grievance, and RWSOne water-quality datasets alongside sovereign model inference.',
    href: '#platform',
  },
  {
    id: 'googlegemma',
    name: 'Google Gemma 4 (31B)',
    category: 'AP Sovereign Inference Gateway',
    badge: '31B · Open Weights',
    logoPath: '/brands/googlegemma.svg',
    roleInRice:
      'Powers sovereign agronomic planning, multilingual soil/patta extraction fallback, and low-latency reasoning inside AP AI Living Labs.',
    href: '#platform',
  },
  {
    id: 'sarvam',
    name: 'Sarvam AI (Sarvam 30B)',
    category: 'Indic Sovereign LLM',
    badge: 'Indic & తెలుగు',
    logoPath: '/brands/sarvam.svg',
    wideLogo: true,
    roleInRice:
      'Delivers grounded Telugu, Hindi, Tamil, Kannada, and English farm advisories, crop-loss triage, and voice-ready action briefs.',
    href: '#platform',
  },
  {
    id: 'qwen',
    name: 'Qwen 4 & Qwen3-ASR 1.7B',
    category: 'Multimodal Reasoning & Voice ASR',
    badge: 'ASR + VL Embed',
    logoPath: '/brands/qwen.svg',
    roleInRice:
      'Drives field voice transcription (Qwen3-ASR-1.7B), vision-language matching, and sovereign synthesis for mandi and pest workflows.',
    href: '#platform',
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
        className={`group/pill mx-2 flex w-[274px] shrink-0 cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
          isActive
            ? 'border-[#0A3B1E] bg-white shadow-sm ring-1 ring-emerald-700/20'
            : 'border-slate-200 bg-white/95 hover:border-emerald-400'
        }`}
      >
        <div
          className={`flex h-10 ${
            item.wideLogo ? 'w-14 px-1.5' : 'w-10 p-1.5'
          } shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-white`}
        >
          <img
            src={item.logoPath}
            alt={item.name}
            loading="eager"
            decoding="async"
            className="h-full w-full object-contain"
          />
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
      aria-label="Official Technology, Protocol and Platform Symbols"
      className={`border-t border-slate-200/80 bg-[#FAF8F2] ${compact ? 'py-8' : 'py-12'} overflow-hidden`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0A3B1E]">
              <Sparkles className="h-3 w-3" />
              Powered By &amp; Built On · Official Stack &amp; Public APIs
            </span>
            <span className="hidden text-xs text-slate-500 sm:inline">
              Hover to pause · Click any logo card to inspect its live integration
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-600">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
            30 Official Brand &amp; Protocol Symbols
          </span>
        </div>
      </div>

      {/* Dual-Track Seamless Horizontal Marquee */}
      <div className="rice-marquee-group relative mt-5 space-y-3">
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
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-8 ${
                selected.wideLogo ? 'w-12 px-1' : 'w-8 p-1'
              } shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white`}
            >
              <img src={selected.logoPath} alt={selected.name} className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-slate-900">{selected.name}: </span>
              <span className="text-slate-600">{selected.roleInRice}</span>
            </div>
          </div>
          {selected.href.startsWith('http') ? (
            <a
              href={selected.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A3B1E] px-2.5 py-1 font-mono text-[11px] font-bold text-white hover:bg-[#082d17]"
            >
              Open Repo
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : selected.href.startsWith('/') ? (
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
