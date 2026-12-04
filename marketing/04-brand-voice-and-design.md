# 04 — Brand Voice & Design Token System

## 1. Extracted Design Tokens (`src/app/globals.css`)
- **Canvas & Surfaces:**
  - `--background`: `#FFFFFF` (`0 0% 100%`) — Crisp daylight-readable paper white for field/office clarity
  - `--agri-parchment`: `#FAF8F2` — Warm earth section tint
  - Dark Telemetry / Hero Grounds: `#091912` / `#06281B` / `#020617` (`bg-slate-950`)
  - Hairline Borders: `#E2E8F0` (`border-slate-200`) / `#D1FAE5` (`border-emerald-100`)
- **Semantic Brand Palette:**
  - Primary Agronomic Green: `#115E3A` (`--primary: 152 69% 22%`) and `#0F5132` / `#0A3B1E` (`--agri-earth`)
  - Satellite / Water Accent Blue: `#0284C7` (`--accent: 199 89% 38%`)
  - Harvest Amber / Gold: `#DF9F26` (`--agri-gold`)
- **Typography:**
  - UI & Editorial Headings: `Inter` (`font-sans`, `cv02`/`cv03`/`cv04`/`cv11` tabular features) + Georgia/Serif contrast headers (`font-serif` in market/diagram workspaces)
  - Telemetry, Prices (`₹/Q`), Coordinates & Status Badges: `JetBrains Mono` (`font-mono`, always `tabular-nums`)

## 2. Brand Voice & Copy Discipline (`MR-CMO` + `Taste-Skill`)
1. **Plain, Field-Grounded Language:** Write like an agronomist and logistics operator in Chittoor, not a SaaS brochure generator.
   - *Banned AI-isms:* "revolutionizing synergy", "empowering next-gen paradigms", "unlocking limitless potential", "AI-powered magic".
   - *Preferred RICE phrasing:* "deducts haulage across APMC yards", "pre-cools within 10 km", "caps drift above 15 km/h wind", "syncs SoilGrids pH to drip liters/day".
2. **Equal Telugu & English Respect (`EN / తెలుగు`):** Telugu copy must be natural, idiomatic agricultural Telugu (e.g., *శీతల గది*, *మండి ధర*, *రైతు & FPO*), never robotic word-for-word translation.
3. **Claims Verification Tagging:** Whenever showing projected savings (`-45% water`, `+19% net`), clarify the physical mechanism (*"via NASA root-zone + FAO-56 ET₀"*, *"via haulage-adjusted mandi routing"*).

## 3. UI & Layout Craftsmanship Rules (`Taste-Skill` Gate)
- **Single Horizontal Container Grid:** Every primary marketing section aligns strictly to `mx-auto max-w-6xl px-4 sm:px-6` so left and right content edges remain ruler-straight across `1440px`, `1024px`, `768px`, and `390px`.
- **Restrained Surface Hierarchy:** No gratuitous neon glows, glowing blobs, or excessive tab bars. WebGL / complex charts stay strictly inside functional telemetry tabs and `/digital-twin`.
- **Quiet Micro-Interactions:** Subtle `160ms–200ms` cubic-bezier fade transitions (`.rice-panel-enter`, `.rice-lang-fade`), high-contrast text on scrims (`#06281B/88`), and `tabular-nums` on every financial or agronomic readout.
