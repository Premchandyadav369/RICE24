# Selling RICE MCP on MCPMarketHUB (`app.mcpmarket.com`) — Complete Pricing & Launch Playbook

## 1. Recommended 4-Tier Pricing Matrix (Open-Core Model)

Never charge for the raw MIT GitHub repo alone—anyone can run `uvx rice-mcp` locally. Instead, keep **27 core tools free** as your global top-of-funnel hook, and charge for the **30 Commercial Hosted Pro tools** (EU EUDR compliance, Verra VM0042 carbon dMRV, Sentinel-2 L2A STAC NDVI, Parametric Actuarial Strikes, AgriStack UFSI/ONDC, Routed Cold Arbitrage, 6 Vector SVGs, and IBM Heron r2 QUBO Optimization) + managed zero-setup HTTP uptime.

| Tier | Where to List on `app.mcpmarket.com` | Suggested Price | What the Buyer Gets |
| :--- | :--- | :--- | :--- |
| **Community Open (`$0`)** | **Tools** (Public Directory Listing) | **$0 / Free** | `uvx rice-mcp` + **27 Core Free Tools** on `https://rice-24.vercel.app/api/rice-mcp/rpc` (weather, soil, NPK bags, FAO-56 irrigation, mandi quotes, CIB&RC IPM, P&L baseline audit). Drives installs & SEO. |
| **Commercial Skill Pack** | **Skills** -> **Sell** | **$19 one-time** | Both curated production workflows (`rice-agri-export-carbon.SKILL.md` + `rice-quantum-antiglut-fpo.SKILL.md`) teaching Claude/Cursor/Codex multi-tool agricultural, EUDR, Carbon & QUBO execution without hallucination. |
| **RICE Pro Toolkit (Sweet Spot)** | **Toolkits** -> **Sell** | **$29 / month** *(or **$149 once** Indie License)* | Managed hosted `https://rice-24.vercel.app/api/rice-mcp/rpc` **Pro License Key** unlocking **all 57 tools** (30 Pro tools: EUDR EU 2023/1115 polygons, Verra VM0042 dMRV, Sentinel-2 NDVI, Parametric Claims, ONDC Beckn, VPD/VRA, Quantum QUBO, 6 SVGs) + Skills pack. |
| **Enterprise District / FPO** | **Direct / Custom Toolkit** | **$199 / month** *(or **$1,990/yr**)* | Dedicated cluster calibration, Supabase tenant isolation, live WhatsApp FPO bot + custom IBM/D-Wave QPU batch scheduling. |

---

## 2. Exact Copy-Paste Fields for `app.mcpmarket.com` -> **Sell**

- **Product Title**: `RICE Bharat Agri-Climate, Export (EUDR) & Carbon dMRV Pro MCP`
- **Short Tagline**: `57 deterministic agronomy, EU 2023/1115 EUDR export, Verra VM0042 carbon dMRV, ONDC commerce & QUBO optimization tools in strict ToolEnvelopes.`
- **Hosted Endpoint URL**: `https://rice-24.vercel.app/api/rice-mcp/rpc`
- **Discovery Manifest**: `https://rice-24.vercel.app/.well-known/mcp.json`
- **Open-Source Core Repo**: `https://github.com/Premchandyadav369/rice-mcp`
- **Authentication Header**: `Authorization: Bearer ${RICE_PRO_KEY}`
- **Interactive Try-Now URL**: `https://rice-24.vercel.app/mcp`

---

## 3. Issuing License Keys When Someone Buys

When a customer completes checkout on MCPMarketHUB (or via your Stripe/Razorpay link), generate a cryptographically signed stateless key (`rice_pro_v1.<payload>.<sig>`) locally in 1 second (using `RICE_AUTH_SECRET` from your `.env`):

```bash
# 1-year Pro key for a buyer
node scripts/mint-mcp-license.mjs --buyer "buyer-email-or-handle" --tier pro --days 365

# 14-day trial key
node scripts/mint-mcp-license.mjs --buyer "trial-user" --tier pro --days 14
```

Verify any buyer key works live against Vercel:
```bash
curl -s -X POST https://rice-24.vercel.app/api/rice-mcp/rpc \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <MINTED_KEY>" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"optimize_cluster_qubo_quantum","arguments":{"scale_acres":30}}}'
```

---

## 4. Payout Note (India Creators)
Before publishing paid checkout directly inside `app.mcpmarket.com`, verify inside **Settings -> Payouts** whether Stripe Connect supports your Indian bank/entity directly. If Stripe Connect is unavailable for solo Indian accounts, sell the **Skill / Config** or list `$0` with checkout/license provisioning handled by your Razorpay / Stripe International account.
