# 03 — April Dunford 5+1 Positioning & 30-Day GTM Plan

## 1. April Dunford 5+1 Positioning Canvas

1. **Competitive Alternatives:**
   If RICE did not exist today, FPOs and smallholders in Chittoor / South India would piece together:
   - Word-of-mouth pesticide dealers for crop advice (incentivized to oversell)
   - Paper notebooks for irrigation/expenses
   - Calling 2–3 local commission agents (*dalals*) by phone to guess Tomato/Chilli/Paddy prices
   - Borrowing from informal lenders at 36%+ p.a. because harvest must be dumped immediately at harvest peak

2. **Unique Attributes (Verified in Codebase):**
   - **Closed-Loop Plot-to-Payout Telemetry Mesh:** Changing hub, crop, or soil pH recalculates drip irrigation liters, WHR credit headroom, carbon MRV, and APMC routing live in one shared React context (`RiceOsProvider`).
   - **All-Crop, All-India AGMARKNET Intelligence:** Live `data.gov.in` arrival prices across every reported commodity matched automatically against CACP MSP + estimated haulage + intra-day grade spreads + Groq Llama 3.3 selling strategy.
   - **6-Reality Farm Digital Twin (`/digital-twin`):** Lets an FPO or farmer simulate Business-as-Usual vs. Precision Cold-Chain vs. Drought/Price-Crash scenarios side-by-side before spending rupee one.
   - **Bilingual Native (`EN / తెలుగు`):** Built specifically around Telugu & English decision workflows from Palamaner/Chittoor outward.

3. **Value Enabled for Customers:**
   - Cuts cultivation input & water waste before harvest, cuts post-harvest spoilage after harvest via pre-cooling/WHR holding logic, and prevents distress farmgate selling via net-realization APMC/B2B routing.

4. **Target Customer Segment (Sequenced Audience Order):**
   - **Wave 1 (Beachhead — Days 1–90):** **500–2,500 member FPOs & Horticultural Clusters** in Chittoor / Palamaner / Madanapalle / Guntur / Nizamabad (high-perishability + high-value crops: Tomato, Red Chilli, Mango, Groundnut, Turmeric, Paddy).
   - **Wave 2 (Demand Pull):** **Institutional B2B & Export Buyers** needing APEDA/GlobalG.A.P.-ready traceable lots with 14-day harvest visibility.
   - **Wave 3 (Balance Sheet Multiplier):** **NBFCs, Cooperative Banks & Crop Insurers** underwriting via RICE's Digital Farm Passport + WHR inventory verification.

5. **Market Category:**
   - **Primary Frame:** *Full-Stack Rural Operating System & Cold-Chain Market Infrastructure* (NOT "another crop advisory app").

---

## 2. 30-Day Field GTM Action Plan (Chittoor Proving Ground)

| Week | Focus | Concrete Deliverable | Success Gate |
|---|---|---|---|
| **Week 1** | **FPO Cluster Onboarding** | Sign 1 anchor FPO (Palamaner/Madanapalle corridor, 50 initial plots) via `/#pilot` | 50 plot coordinates + crops synced into RICE GIS |
| **Week 2** | **Baseline Calibration** | Run SoilGrids/NASA sync + local lab audit on those 50 plots; switch village coordinators onto EN/TE OS | All 50 plots have verified NPK/ET₀ + drip plans |
| **Week 3** | **Mandi & Cold-Room Dispatch Test** | Route initial harvest lots using live `/api/india-mandi` net-realization signals vs. farmgate bid | Document ₹/quintal spread across 10 test lots |
| **Week 4** | **B2B Buyer & Case Study Lock** | Deliver QR Farm Passport lots to 1–2 regional B2B buyers + publish **verified cohort numbers** on `/` | Replace modeled targets with live pilot proof |
