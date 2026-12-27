---
name: rice-agri-export-carbon
description: Execute audit-ready EU Deforestation Regulation (EU 2023/1115) checks, Verra VM0042 carbon dMRV baselines, CIB&RC banned-pesticide gates, and ONDC:AGR10 Beckn commerce payloads using RICE Bharat MCP.
---

# RICE Agri-Export, Compliance & Carbon dMRV Workflow

Use this skill whenever the user needs verifiable farm-to-port compliance, deforestation geo-audits, carbon credit modeling, or decentralized Indian agri-commerce via `rice-agriculture-mcp` (`https://rice-24.vercel.app/api/rice-mcp/rpc`).

## Mandatory Guardrails
1. **Zero-Hallucination Envelope Rule**: Never fabricate hectare boundaries, carbon tonnage, or chemical clearance numbers. Always read values directly from the returned JSON `ToolEnvelope` (`data`, `provenance`, `confidence`, `warnings`).
2. **CIB&RC Zero-MRL Safety**: Never recommend banned molecules (`Monocrotophos`, `Carbofuran`, `Paraquat`, `Phorate`, `Endosulfan`, `Carbaryl`). Always run `get_cibrc_ipm_schedule` or `detect_pest_and_disease` before crop protection guidance.
3. **Consent Before Credit**: Never assemble credit/KCC bundles without validating `verify_agristack_ufsi_consent` with `consent_granted: true`.

## Step-by-Step Pipeline

### Step 1 — Parcel & Satellite Health Grounding
1. Call `get_crop_health_ndvi` with plot coordinates (`lat`, `lon`) or hub name to verify Sentinel-2 L2A pass date and cloud-cover caveats.
2. Call `simulate_iot_vpd_vra` to compute Tetens Vapor Pressure Deficit (`vpd_kpa`), blight risk, and 3-zone Variable-Rate NPK dosing.

### Step 2 — EUDR (EU 2023/1115) & Pre-Harvest Interval Gate
- Call `verify_eudr_export_compliance` with `hub_name`, `crop`, `acres`, `farmer_id`, `last_spray_date`, `harvest_date`, `phi_days`, and optional `polygon_coords`.
- Reject export lots cleanly if `phi_days` clearance fails or polygon closure is invalid.

### Step 3 — Carbon dMRV & Trust Equity Accounting
- Call `audit_block_dmrv` (for AWD paddy, zero-till, no residue burn, synthetic N reduction, and agrivoltaic solar) to quantify modeled Verra `VM0042` / Indian CCTS abatement.
- For pooled blocks retaining 100% farmer patta ownership, run `calculate_pooled_block_trust` to output transparent 84% farmer / 4.4% cold-solar SPV / 3.6% platform splits.

### Step 4 — Decentralized Commerce (`ONDC:AGR10`)
- Call `build_ondc_beckn_agr10_payload` (`action: "on_search"`, `cold_stored: true`, `eudr_compliant: true`) to produce a validated Beckn v1.2.0 catalog item.
- Optionally export a vector SVG chart via `plot_mandi_net_waterfall` or `plot_cluster_cashflow_stack` for visual buyer dossiers.
