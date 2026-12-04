# 01 — Product Information & Strict Claims Boundary

## 1. Verified Identity & Operations HQ
- **Brand:** RICE (*Revolution In Cultivating Excellence*) — RICE Bharat
- **Primary Market Proving Ground:** Palamaner & Chittoor District, Andhra Pradesh (with pan-India telemetry coverage across 24 pre-configured hubs + any village/PIN via geocode)
- **Founding Team:**
  - **V C Premchand Yadav** — Founder & CEO (Agri-OS Architecture, Digital Twin, AI)
  - **P R Kiran Kumar Reddy** — Co-Founder & COO (Field Operations, FPO Clusters, Micro Cold-Chain & OSRM Logistics)
  - **Kurapati SriHarshaVardhan** — Co-Founder (Market Linkages, B2B Offtake & Institutional Partnerships)
- **Official Contact:** `+91 90308 22369` · `rice140624@gmail.com`

## 2. Verified Live Product & API Surface (From Codebase)
1. **Unified Telemetry Mesh (`RiceOsProvider`, `InterconnectCommandBar`)**
   - Bilingual **English (`en`) & Telugu (`te`)** reactive UI across the OS.
   - Allows selecting 24 national agri hubs **or overriding to any custom crop** in India.
   - Real-time data ingestion across 16 Next.js API routes:
     - `/api/india-mandi` — Pan-India, all-crop `data.gov.in` AGMARKNET quotes with CACP MSP benchmarks, logistics deductions, intra-day spread, arbitrage pairs, and Sell/Hold/Direct B2B signals.
     - `/api/india-weather` & `/api/google-maps/weather` — Open-Meteo & Google Weather API forecasts, spray windows (`/api/spray-window`), and NASA POWER solar/evapotranspiration (`/api/nasa-power`).
     - `/api/elevation-soil` — Elevation/DEM + SoilGrids pH & Soil Organic Carbon (SOC) lookup.
     - `/api/google-maps/places` & `/api/google-maps/routes` & `/api/osrm-route` — Nearby APMCs, cold storages, soil labs, and haulage distance routing.
     - `/api/ai/advise` & `/api/leaf-diagnose` & `/api/ai/status` — Groq (`llama-3.3-70b-versatile`, `openai/gpt-oss-120b`, etc.) and Gemini Genkit agronomy/market strategy + plant pathology vision workflows.
     - `/api/pilot` — Live pilot onboarding capture with tracking reference generation (`RICE-...`).
2. **21 Integrated OS Workspaces (`PlatformShowcase`)** across 5 domains (`Field & GIS`, `Agronomy & Inputs`, `Markets & Cold-Chain`, `Credit, Khata & Schemes`, `AI & Palantir Ontology`), plus the standalone `/digital-twin` **6-Reality Farm Simulation** route.

---

## 3. Strict Claims Boundary (MR-CMO Discipline)

Every website headline, pitch deck slide, social post, and `llms.txt` line MUST obey this boundary:

### MAY BE CLAIMED (Verified in Codebase / Public Standards)
- Pan-India **all-crop** live AGMARKNET price discovery via `data.gov.in` with automated CACP MSP comparison.
- Live multi-source geospatial stack integrating **Open-Meteo, NASA POWER, SoilGrids, OpenStreetMap/OSRM, Google Maps Platform (Places, Routes, Weather), Groq, and Gemini**.
- Bilingual **English and Telugu (`EN / తెలుగు`)** interface with synchronized plot-to-market calculations.
- End-to-end simulation of FAO-56 ET₀ drip targets, spray drift windows, solar cold-room WHR credit liquidity (70% LTV logic), carbon MRV estimates, and B2B QR Farm Passports.
- **24 Pan-India Hub Presets** spanning all **15 ICAR Agro-Climatic Zones**, centered operationally around **Palamaner & Chittoor, Andhra Pradesh**.

### MUST BE LABELED AS "TARGET / BENCHMARK" (Modeled Economics — Never Staged as Audited Customer Results)
- `-45%` irrigation water reduction, `-28%` / `₹1,800/acre` chemical input reduction, `22% → 4%` post-harvest spoilage drop, `+19%` net farmer realization uplift, and `T+0` instant UPI payout velocity.
- Micro-cold room economics (`500 MT`, `₹55/q` storage benchmark) and annual hub GMV formulas in the interactive calculators.

### PROHIBITED CLAIMS (Zero Tolerance — Do Not Publish)
- Never invent fabricated active user counts (e.g., *"50,000+ active farmers"* or *"₹100 Cr+ settled GMV"*).
- Never claim active banking licenses, SEBI/RBI NBFC status, or direct government e-NAM legal ownership; RICE provides decision, routing, and WHR/KCC data readiness infrastructure for partner FPOs, buyers, and lenders.
- Never claim certifications RICE does not hold; when referencing GlobalG.A.P. or APEDA, state **"aligned checklist / QR traceability readiness"**, not *"RICE-certified export authority"*.
