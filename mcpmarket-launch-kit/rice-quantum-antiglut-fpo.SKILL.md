---
name: rice-quantum-antiglut-fpo
description: Run anti-glut crop portfolio optimization (12-qubit QUBO / OpenQASM 3.0), cold-chain routed net profit comparisons, parametric weather strike checks, and 12-month farmer P&L baseline audits via RICE MCP.
---

# RICE FPO Anti-Glut, Cold-Chain & Field P&L Auditing Workflow

Use this skill for smallholder FPO cluster planning, mandi price-crash prevention, micro-cold arbitrage, parametric insurance triggers, and grounded 12-month farm cost audits.

## Workflow Order

### Step 1 — Ground Truth 12-Month Farm Baseline Audit (Free Tool)
- Before proposing interventions, run `audit_farmer_baseline_pnl` using actual farmer inputs (`acres`, `pumping_spend_inr`, `fertilizer_spend_inr`, `pesticide_spend_inr`, `gross_revenue_inr`, `spoilage_loss_pct`, `loan_principal_inr`, `loan_interest_apr_pct`).
- Report exact baseline net `₹/acre`, spoilage leak, and informal debt leak clearly alongside conservative recovery projections.

### Step 2 — Congestion-Safe Crop & QUBO Allocation (`Pro`)
- Run `optimize_cluster_qubo_quantum` (`problem_type`: `crop_antiglut_qubo`, `cold_vrp_qubo`, or `agrivoltaic_dispatch_qubo`, default backend `ibm_kingston_heron_r2`) to obtain the 12-qubit Ising optimal block split and Heron r2 (`cz`/`rx`/`rz`/`sx`) ISA `OpenQASM 3.0` circuit.
- Always state clearly whether output comes from the verified `ibm_kingston` benchmark + calibrated Heron r2 simulator vs live QPU shots.
- Pair with `plot_qubo_ising_energy_landscape` when the user asks for an annealing convergence chart.

### Step 3 — Routed Cold-Chain Net Profit & Parametric Cover (`Pro`)
1. Run `compare_markets_net_profit_routed` (`cold_chain: true`) to deduct real OSRM road freight and $Q_{10}$ spoilage across regional mandis.
2. Run `trigger_parametric_insurance` + `plot_parametric_risk_curve` for dry-spell (`dry_spell_12d`), heatwave (`heatwave_41c_72h`), cloudburst (`cloudburst_85mm`), or Sentinel-2 NDVI shock triggers.
