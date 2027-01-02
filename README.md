# RICE Bharat — The Operating System for Indian Agriculture

> **Revolution In Cultivating Excellence (RICE)** unifies live satellite telemetry, FAO-56 precision irrigation, 5-language agronomy (`EN · తెలుగు · हिन्दी · தமிழ் · ಕನ್ನಡ`), 10 km solar micro-cold storage, 70% LTV e-NWR/Cold-Crate working capital, Stackelberg anti-glut cluster planning, and direct T+0 B2B procurement into one full-stack agritech platform and offline-first Field PWA.

---

## What RICE Offers as a Startup

RICE operates as a four-sided agritech infrastructure and intelligence stack where **core smallholder software stays free (`₹0`)** and revenue compounds through FPO cluster efficiency, cold-chain liquidity, B2B procurement spreads, and institutional APIs (`4.05x` SaaS + Fintech take-rate multiplier):

| Stakeholder | Offer & Core Deliverables | Commercial Model |
| :--- | :--- | :--- |
| **Farmers & Smallholders** | 5-language (`EN · ते · हि · த · ಕ`) FAO-56 ET₀ alerts, 06:00 AM WhatsApp briefs, offline Field PWA (`/app`), Rear-Camera Leaf AI Doctor, Voice Khata + Bank KCC CSV export, `15L/200L` Tank-Mix doser, CHC drone/tractor booking, 10 km solar cold crates, & 70% LTV e-NWR credit replacing `36%` informal loans | **`₹0` Core App Forever** · 100% Patta land title untouched · Pay only on cold storage / post-harvest value realization |
| **FPOs & Producer Collectives** | Stackelberg anti-glut nursery staggering (`W0/W1/W2`), RTGS Data Clean Room safe-water acreage checks, bulk FCO fertilizer/bio-input indent pooling (`12%–18%` rebates), shared solar reefers (`22% → ≤4%` spoilage reduction), & automated NPCI DBT member dividend audits | **`₹499–₹999 / acre` Co-Managed SaaS** · Zero upfront capex on `30–50 acre` anchor pilot blocks |
| **B2B Buyers, Processors & Exporters** | Direct farm-to-fork RFQ desk synced to farmer phones, CIB&RC Zero-MRL spray compliance logs, EU EUDR Dec-2020 geo-polygon exports, origin-sealed cold reefer E-Way clearance, QR traceability seals, & `65%` upside-collar T+0 UPI settlement | **`1.5%–2.5%` Verified Direct Spread** · Shrinkage-insured pre-assayed Grade-A supply |
| **Banks, NBFCs & Enterprise Agri-AI** | Live cold-crate custody + NDVI underwriting risk feeds (`/api/fintech/underwrite`), **`70`-tool `rice-mcp`** JSON-RPC 2.0 server (`/.well-known/mcp.json`), `6` Multi-Physics Simulators (`/api/simulations/run`), & OpenEnv 12-tick RL Farm MDP (`/api/openenv/farm`) | **`30` Free Open-Core + `40` Pro Metered MCP Tools** & institutional risk APIs |

---

## How Every ₹100 Works (Normally vs. With RICE vs. RICE Capital Allocation)

### 1. Consumer Retail Food ₹100 Split (Horticulture Benchmark vs. RICE Cold Loop)
| Channel Slice | Normally Today (`₹100`) | Under RICE Direct Loop (`₹100`) | What Changed |
| :--- | :---: | :---: | :--- |
| **Farmer Direct Share** | **₹38** | **₹67** (`+₹29` / `+76%`) | Eliminates multi-tier arhatiya cuts; adds cold-hold & 65% upside B2B collar |
| **Post-Harvest Rot / Spoilage** | ₹20 | **₹6** | 10 km solar pre-cooling (4°C–8°C PCM) + plastic crates |
| **Logistics & Cold Transit** | ₹16 | ₹18 | Pooled OSRM shared reefers & origin QC seals |
| **Middlemen / Platform Spread** | ₹26 | **₹9** | Transparent buyer RFQ + TReDS/e-NWR spread replaces opaque brokerage |

*(Note: Grains/oilseeds and spices adjust dynamically per crop inside [src/lib/rice-simulations-engine.ts](src/lib/rice-simulations-engine.ts) and `/#rupee-100`.)*

### 2. Farm-Level ₹100 Outflow & Kept Surplus (Per ₹100 Gross Harvest Value)
| Expense / Surplus Line | Normal Smallholder (`₹100`) | RICE Precision Cluster (`₹100`) | Mechanism |
| :--- | :---: | :---: | :--- |
| **Chemical Sprays & Blanket NPK** | ₹28 | **₹14** | 12%–18% FCO bulk indent rebate + Trichoderma / Leaf AI dosing |
| **Pumping, Diesel & Water Loss** | ₹24 | **₹6** | FAO-56 ET₀ drip schedule + solar pump feeder savings |
| **Credit / Interest Cost** | ₹18 (`36%+` Sahukar) | **₹5** (`10.5%–12.5%` e-NWR) | 70% LTV Cold-Crate / WDRA bridge loan without touching Patta title |
| **Freight, Commission & Cuts** | ₹14 | **₹5** | Pooled FPO trucks & digital weighbridge grading |
| **Net Surplus Kept by Farmer** | **₹16** | **₹70** (`+₹54` kept) | Farmer keeps land title while capturing margin + spoilage recovery |

### 3. How RICE Uses Every ₹100 (Revenue & Seed Capital Allocation)
| Allocation Category | Per ₹100 Platform Revenue | Allocation Category | Per ₹100 Seed Capital |
| :--- | :---: | :--- | :---: |
| **Solar Cold Vault & IoT Ops** | ₹28 | **10 km Solar Pre-Coolers & Sensors** | ₹38 |
| **AI, MCP, Satellite & Cloud** | ₹22 | **Engineering, 70 MCP Tools & PWA** | ₹26 |
| **Village Agronomist Cadre** | ₹18 | **FPO Pilot Clusters & Buyer Desk** | ₹18 |
| **Credit / Escrow Risk Reserves** | ₹16 | **Compliance (CIB&RC / WDRA / EUDR)** | ₹10 |
| **Operating Margin / Buffer** | ₹16 | **T+0 Working Capital & Audit** | ₹8 |

---

## System Architecture

```mermaid
flowchart LR
  User["Farmer / FPO / B2B Buyer & AI Agents"] --> UI["Next.js 15 App Router & Offline PWA (/app, /, /mcp, /digital-twin, /investors)"]
  UI --> APIs["45+ API Routes (/api/*) & JSON-RPC 2.0 MCP (/api/rice-mcp/rpc)"]
  UI <--> IDB["IndexedDB Offline Outbox + Service Worker (sw.js)"]
  APIs --> Engines["Core Engines (src/lib/)"]
  Engines --> E1["rice-mcp Engine (70 Tools · Free + Pro)"]
  Engines --> E2["6 Multi-Physics & Bio-Economic Simulators"]
  Engines --> E3["OpenEnv 12-Tick Farm RL MDP & Game Theory"]
  Engines --> E4["AP AI Living Labs (28 RTGS APIs · Data Lake v1)"]
  APIs --> External["Live Feeds & Models"]
  External --> X1["data.gov.in AGMARKNET & Open-Meteo"]
  External --> X2["Supabase (Khata, Pilots, Chambers)"]
  External --> X3["Groq · AP Sarvam-30B · Gemma-4 · Gemini"]
```

---

## Platform Surfaces & Routes

| Route | Purpose | Highlights |
| :--- | :--- | :--- |
| **`/`** | Main Flagship Platform | Interactive OS workspace (`27` workflow modules, `#platform`), **What RICE Offers** (`#offers`), **Our Services** (`#services`), Pan-India 24-hub Live Telemetry Hero, **Organic & Regional Analytics** (`ALL_PLOT_HUBS`), **Multi-Physics Lab**, and Compliance exports |
| **`/services`** | **Our Services Directory** | Interactive hub-aware directory across Cold Storage (`10 km`), WDRA Silos, Drones/CHC Fleet, `70%` WHR, Shared Reefers, FCO Input Pooling & MCP APIs wired live to `POST /api/operations/execute` |
| **`/app`** | **Real-World Mobile SuperApp & Field PWA** | Dual mode (**`Full Field App Mode`** standalone PWA & **`3-App Showcase`**) with synced **Farmer OS ↔ FPO Cluster OS ↔ B2B Enterprise Terminal**, **Pocket `Sim Lab`**, live GPS lock, IndexedDB offline outbox, QR Digital Passport, and mounted `#app-full-simulators` |
| **`/mcp`** | **RICE MCP Studio (70 Tools)** | Interactive explorer & live runner for all `70` deterministic MCP tools, Python library snippets, `/.well-known/mcp.json` discovery, `llms.txt`, and **AP AI Living Labs (28 APIs)** inspector (`?tab=living-labs`) |
| **`/digital-twin`** | 6-Reality & OpenEnv RL Sandbox | Interactive 12-tick farm RL environment (`reset` / `step` / `ai_step`), 3D canopy observation viewer, weather/price shock regimes, and AP RTGS guardrail telemetry |
| **`/investors`** | Investor Data Room & Economics | Unit economics (`4.05x` SaaS + Fintech take-rate multiplier), **Stackelberg Anti-Glut Game Theory Solver**, Agritech Competitor Absorber, Bear Stress simulator, and IC Q&A AI |
| **`/founder-lab`** | Passkey-Protected Founder Studio | Internal strategy, pitch & diligence tooling gated by server cookie verification |
| **`/contact`**, **`/about`**, **`/privacy`** | Operations, Overview & DPDP Policy | Live pilot onboarding (`POST /api/pilot`), farmer contact, and data privacy controls |

---

## Key Capabilities Implemented

### 1. Offline-First Real-World Mobile SuperApp (`/app` · `public/manifest.json` · `public/sw.js`)
- **Three Counterparty Personas Synced Live** (`src/components/sections/mobile-superapp-demo.tsx`):
  - **Farmer OS**: Live IST clock, hardware GPS hub matching (`src/lib/browser-location.ts`), live AGMARKNET spot rate + price target alerts, persisted **Daily Field Checklist**, Rear Camera (`capture="environment"`) **Leaf AI Doctor** with saved scan history, **Plot Khata P&L** with **Bank KCC CSV export** (`src/lib/mobile-field-kit.ts`), Tank-Mix `15L / 200L` doser, **70% WHR + PM-KUSUM Solar calculator**, CHC drone dispatch, B2B RFQ commitments, and **`WA Brief`** morning WhatsApp dispatch (`POST /api/whatsapp/morning-brief`).
  - **FPO Cluster OS**: Interactive Stackelberg anti-glut staggering (`W0/W1/W2`), RTGS Data Clean Room safe-acreage cap check, FCO bulk fertilizer indent pooling, shared reefer pooling, and NPCI DBT member audits.
  - **B2B Enterprise Terminal**: Broadcast live harvest RFQs directly onto farmer phones, weighbridge & QC assay (`E-Way` seal + T+0 UPI settlement), QR Farm Passport traceability, Scope 3 tracking, and real-time take-rate modeling.
- **IndexedDB Village Offline Resilience** (`src/lib/offline-queue.ts`): Khata entries and solar cold vault bookings queue safely inside IndexedDB whenever signal drops (testable via the in-app `Offline Village 2G` switch) and replay cleanly upon reconnect or 1-tap `Sync Outbox`.

### 2. `rice-mcp` 70-Tool Server (`src/lib/rice-mcp-engine.ts` · `/api/rice-mcp/rpc`)
- Exposes **70 deterministic JSON-RPC 2.0 agritech tools** (`Free` + `Pro` tiers) discoverable via `GET /.well-known/mcp.json` and `/api/rice-mcp`.
- Covers hyperlocal ET0 irrigation schedules, CIB&RC bio-IPM leaf pathology triage (`src/lib/plant-pathology-catalog.ts`), pan-India AGMARKNET arbitrage + CACP MSP spread scoring (`/api/india-mandi`), solar cold-room sizing, OGC GeoJSON / EU EUDR / ONDC:AGR10 / ISOBUS exports (`/api/standards-export`), Quantum QUBO crop rotation planning (`src/lib/quantum-agri-qubo.ts`), AP RTGS microclimate/water queries, and all 6 physics simulators.

### 3. 6 Multi-Physics & Bio-Economic Simulators (`src/lib/rice-simulations-engine.ts`)
Available via **`POST /api/simulations/run`**, inside **`/app#app-full-simulators`**, **`/#platform` (`Simulators (6)`)**, and directly inside the phone **`Sim Lab`** tab:
1. **`simulate_cold_chain_thermal`** — Solar cold-room core pulldown, phase-change blackout hold (`hrs`), and Arrhenius $Q_{10}$ perishability reduction.
2. **`simulate_drip_hydraulics_solar`** — Hazen-Williams pipe friction head loss, Total Dynamic Head (TDH), kWp solar pump sizing, and emitter uniformity.
3. **`simulate_soil_carbon_monte_carlo`** — Verra VM0042 organic carbon accumulation confidence bands (`P10 / P50 / P90`).
4. **`simulate_mandi_arbitrage_monte_carlo`** — 200-path stochastic APMC price simulation with 70% WHR hold vs. collar exit timing.
5. **`simulate_regenerative_soil_transition`** — 4-year chemical input tapering vs. bio-NPK profitability across cluster soil pH bands.
6. **`simulate_regional_value_chain_rupee`** — Traditional chain (`~38%`) vs. RICE Direct (`~68%`) consumer rupee breakdown across all **24 regional clusters** (`ALL_PLOT_HUBS` spanning **15 ICAR agro-climatic zones**).

### 4. AP AI Living Labs (RTGS) & Sovereign Voice/AI (`src/lib/ap-living-labs.ts`)
- Integrates all **28 published AP RTGS APIs** (`25` open-access + `3` restricted Data Clean Room endpoints, `343` fields across `AWARE`, `RWSOne`, and `PGRS`) and Data Lake v1 OAuth2 token lifecycle (`/api/ap-living-labs`).
- Supports sovereign regional inference (`/api/ap-living-labs/inference`), speech-to-text (`/api/ai/transcribe`), Push-to-Talk Voice Agronomist (`src/hooks/use-sovereign-voice.ts`), and full-site AI navigation (`/api/ai/navigate`, `/api/chat`).

### 5. Game Theory & OpenEnv Reinforcement Learning
- **Stackelberg Anti-Glut Cluster Engine** (`src/lib/game-theory-engine.ts` · `/api/game-theory/equilibrium`): Quantifies Price of Anarchy, synchronized cobweb crashes, Herfindahl concentration, and B2B forward collar protection across multi-farmer blocks.
- **OpenEnv Farm RL MDP** (`src/lib/openenv-farm.ts` · `/api/openenv/farm`): Stateful 12-tick crop season MDP supporting manual decisions or Groq LLM tool-agent steps under stochastic monsoon, drought, blight, and mandi-glut shocks.

---

## Tech Stack

- **Framework**: Next.js `15.5` (App Router), React `18`, TypeScript `5`
- **Styling & UI**: Tailwind CSS `3.4`, Radix UI primitives, Lucide Icons, `Noto Sans` (Telugu, Devanagari, Tamil, Kannada) + `Plus Jakarta Sans` + `JetBrains Mono`
- **Data Viz & Maps**: Recharts `2.15`, Leaflet `1.9`, `@vis.gl/react-google-maps`
- **AI & Agents**: Vercel AI SDK `v7` (`@ai-sdk/groq`, `@ai-sdk/mcp`, `@ai-sdk/react`), `@assistant-ui/react`, Firebase Genkit (`@genkit-ai/googleai`, `@genkit-ai/next`), AP Sovereign Inference (`sarvam-30b`, `google/gemma-4-31B-it`, `Qwen3-ASR-1.7B`)
- **Database & Auth**: Supabase Postgres (`src/lib/supabase-rice.ts`, `src/lib/supabase-auth-server.ts`) + IndexedDB client offline outbox

---

## Environment Variables

Configure only the keys needed for the integrations you run locally or in deployment (never commit `.env`):

| Variable | Purpose |
| :--- | :--- |
| `GROQ_API_KEY` | AI copilot navigation (`/api/chat`, `/api/ai/navigate`) and OpenEnv LLM agent steps |
| `GEMINI_API_KEY` | Genkit flows & multimodal leaf/document analysis |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Live Khata ledger, FPO pilots, cold chamber state, and multi-country OTP/OAuth |
| `DATA_GOV_API_KEY` / `DATA_GOV_IN_API_KEY` | Live pan-India AGMARKNET daily APMC mandi arrivals & modal prices |
| `GOOGLE_MAPS_API_KEY` / `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Satellite/places/routes/weather endpoints under `/api/google-maps/*` |
| `OPENWEATHER_API_KEY` | Supplementary localized weather telemetry (`/api/openweather`) |
| `AP_LIVING_LABS_API_KEY`, `AP_LIVING_LABS_INFERENCE_KEY`, `AP_LIVING_LABS_USERNAME`, `AP_LIVING_LABS_PASSWORD` | AP RTGS Data Lake v1 OAuth2 bearer access and Sovereign model gateway |
| `RICE_MCP_PRO_KEYS`, `RICE_AUTH_SECRET`, `FOUNDER_LAB_PASSKEY` | Pro-tier MCP gating, signed receipts, and `/founder-lab` unlock |
| `RICE_WEBHOOK_URL`, `WHATSAPP_VERIFY_TOKEN` | Outbound WhatsApp morning brief dispatch and webhook verification |

---

## Getting Started & Verification

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server** (runs on `http://localhost:9002` with Turbopack)
   ```bash
   npm run dev
   ```

3. **Run automated checks** (`13` unit tests covering India GeoJSON, PWA manifest/SW, pathology CIB&RC compliance, API routes, 70-tool MCP registry, AP Data Lake v1 contracts, OpenEnv RL bounds, 6 simulators, and Field PWA utilities)
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```

4. **Run production build locally**
   ```bash
   npm run start
   ```

---

## Build Notes

- `npm run build` compiles cleanly with two non-blocking upstream library warnings from `@genkit-ai/core` / `dotprompt`: an optional `@opentelemetry/exporter-jaeger` lookup and a webpack `require.extensions` notice from `handlebars`. Both are expected and do not affect static generation or API runtime behavior.
