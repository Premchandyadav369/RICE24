/**
 * Publication-grade zero-dependency Vector SVG & Vega-Lite v5 plotting engine
 * for RICE Bharat MCP Studio & SDK (`agridatakit.plotting` mirror).
 */

import {
  computeIotVpdAndVra,
  evaluateParametricInsurance,
  type ParametricTriggerId,
} from '@/lib/agritech-absorber-engine';
import { solveAgriQuantumQubo, type QuantumProblemType } from '@/lib/quantum-agri-qubo';

const FOREST_DARK = '#071D12';
const FOREST_PRIMARY = '#0A3B1E';
const EMERALD = '#10B981';
const GOLD_AMBER = '#DF9F26';
const SKY = '#0EA5E9';
const INDIGO = '#6366F1';
const ROSE = '#F43F5E';
const SLATE_900 = '#0F172A';
const SLATE_600 = '#475569';
const SLATE_400 = '#94A3B8';
const SLATE_200 = '#E2E8F0';
const CREAM_BG = '#FAF8F2';
const FONT_SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif";
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

function esc(val: unknown): string {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface RiceChartResult {
  title: string;
  subtitle: string;
  svg: string;
  metrics: Record<string, unknown>;
  vega_lite_spec: Record<string, unknown>;
}

export function plotSoilHealthRadar(args: Record<string, unknown> = {}): RiceChartResult {
  const ph = Number(args.ph ?? 6.6);
  const oc = Number(args.organic_carbon_pct ?? 0.72);
  const n = Number(args.nitrogen_kg_ha ?? 280);
  const p = Number(args.phosphorus_kg_ha ?? 24);
  const k = Number(args.potassium_kg_ha ?? 210);
  const m = Number(args.moisture_pct ?? 28);
  const location = String(args.location || 'Palamaner Cluster');

  const axes = [
    { name: 'Soil pH', short: 'pH', score: Math.max(15, Math.min(100, 100 - Math.abs(ph - 6.7) * 28)), raw: ph.toFixed(1) },
    { name: 'Org. Carbon', short: 'OC', score: Math.max(10, Math.min(100, (oc / 0.85) * 100)), raw: `${oc.toFixed(2)}%` },
    { name: 'Nitrogen (N)', short: 'N', score: Math.max(10, Math.min(100, (n / 340) * 100)), raw: `${Math.round(n)} kg/ha` },
    { name: 'Phosphorus (P)', short: 'P', score: Math.max(10, Math.min(100, (p / 28) * 100)), raw: `${Math.round(p)} kg/ha` },
    { name: 'Potassium (K)', short: 'K', score: Math.max(10, Math.min(100, (k / 260) * 100)), raw: `${Math.round(k)} kg/ha` },
    { name: 'Moisture', short: 'H2O', score: Math.max(10, Math.min(100, (m / 32) * 100)), raw: `${Math.round(m)}%` },
  ];
  const overall = Math.round((axes.reduce((acc, a) => acc + a.score, 0) / axes.length) * 10) / 10;
  const rating = overall >= 80 ? 'Optimal' : overall >= 60 ? 'Moderate' : 'Needs Amendment';

  // Left half = Radar Web; Right half = Clean Parameter Scorecard Table
  const cx = 225;
  const cy = 242;
  const radius = 112;
  let rings = '';
  for (const pct of [0.25, 0.5, 0.75, 1.0]) {
    const pts = axes.map((_, i) => {
      const ang = ((-90 + i * 60) * Math.PI) / 180;
      return `${(cx + radius * pct * Math.cos(ang)).toFixed(1)},${(cy + radius * pct * Math.sin(ang)).toFixed(1)}`;
    });
    rings += `<polygon points="${pts.join(' ')}" fill="${pct === 1 ? '#FFFFFF' : 'none'}" fill-opacity="0.55" stroke="#CBD5E1" stroke-dasharray="${pct === 1 ? 'none' : '3 3'}" stroke-width="1"/>`;
  }
  rings += `<text x="${cx + 4}" y="${cy - radius * 0.5 - 3}" font-size="9" font-family="${FONT_MONO}" fill="${SLATE_400}">50%</text>`;
  rings += `<text x="${cx + 4}" y="${cy - radius + 11}" font-size="9" font-family="${FONT_MONO}" fill="${SLATE_400}">100%</text>`;

  let axisLines = '';
  const targetPts: string[] = [];
  const actualPts: string[] = [];
  let dots = '';
  let labels = '';
  axes.forEach((ax, i) => {
    const ang = ((-90 + i * 60) * Math.PI) / 180;
    const xEnd = cx + radius * Math.cos(ang);
    const yEnd = cy + radius * Math.sin(ang);
    axisLines += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="#CBD5E1" stroke-width="1"/>`;
    targetPts.push(`${(cx + radius * 0.85 * Math.cos(ang)).toFixed(1)},${(cy + radius * 0.85 * Math.sin(ang)).toFixed(1)}`);
    const px = cx + radius * (ax.score / 100) * Math.cos(ang);
    const py = cy + radius * (ax.score / 100) * Math.sin(ang);
    actualPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    dots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${FOREST_PRIMARY}" stroke="#FFFFFF" stroke-width="2"/>`;

    const lx = cx + (radius + 24) * Math.cos(ang);
    const ly = cy + (radius + 22) * Math.sin(ang);
    const anchor = Math.abs(Math.cos(ang)) < 0.2 ? 'middle' : Math.cos(ang) > 0 ? 'start' : 'end';
    labels +=
      `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="11" font-family="${FONT_SANS}" font-weight="700" fill="${SLATE_900}">${esc(ax.name)}</text>` +
      `<text x="${lx.toFixed(1)}" y="${(ly + 13).toFixed(1)}" text-anchor="${anchor}" font-size="10" font-family="${FONT_MONO}" fill="${FOREST_PRIMARY}">${Math.round(ax.score)}%</text>`;
  });

  // Clean right-side breakdown bars (prevents any label crowding!)
  let barsSvg = '';
  axes.forEach((ax, idx) => {
    const y = 128 + idx * 45;
    const barW = (Math.min(100, ax.score) / 100) * 190;
    const barColor = ax.score >= 75 ? EMERALD : ax.score >= 55 ? GOLD_AMBER : ROSE;
    barsSvg +=
      `<text x="450" y="${y}" font-size="11" font-family="${FONT_SANS}" font-weight="700" fill="${SLATE_900}">${esc(ax.name)}</text>` +
      `<text x="692" y="${y}" text-anchor="end" font-size="10.5" font-family="${FONT_MONO}" font-weight="700" fill="${FOREST_PRIMARY}">${esc(ax.raw)}</text>` +
      `<rect x="450" y="${y + 7}" width="242" height="10" rx="5" fill="#E2E8F0"/>` +
      `<rect x="450" y="${y + 7}" width="${Math.max(8, (barW / 190) * 242).toFixed(1)}" height="10" rx="5" fill="${barColor}"/>`;
  });

  const title = `ICAR Soil Health Radar — ${location}`;
  const subtitle = `Composite Soil Index: ${overall}/100 (${rating}) · Green Solid = Plot · Amber Dashed = ICAR 85% Band`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="440" viewBox="0 0 720 440" role="img">` +
    `<defs>` +
    `<linearGradient id="soilRadarFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10B981" stop-opacity="0.45"/><stop offset="100%" stop-color="#0A3B1E" stop-opacity="0.22"/></linearGradient>` +
    `</defs>` +
    `<rect width="720" height="440" rx="18" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<rect x="0" y="0" width="720" height="78" rx="18" fill="${FOREST_DARK}"/>` +
    `<rect x="0" y="60" width="720" height="18" fill="${FOREST_DARK}"/>` +
    `<text x="26" y="34" font-size="16" font-family="${FONT_SANS}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>` +
    `<text x="26" y="55" font-size="11" font-family="${FONT_SANS}" fill="#A7F3D0">${esc(subtitle)}</text>` +
    `<rect x="556" y="20" width="138" height="34" rx="17" fill="#10B981" fill-opacity="0.2" stroke="#34D399"/>` +
    `<text x="625" y="42" text-anchor="middle" font-size="12" font-weight="800" font-family="${FONT_MONO}" fill="#FFFFFF">${overall} / 100</text>` +
    `${rings}${axisLines}` +
    `<polygon points="${targetPts.join(' ')}" fill="${GOLD_AMBER}" fill-opacity="0.10" stroke="${GOLD_AMBER}" stroke-width="1.8" stroke-dasharray="5 3"/>` +
    `<polygon points="${actualPts.join(' ')}" fill="url(#soilRadarFill)" stroke="${FOREST_PRIMARY}" stroke-width="2.5"/>` +
    `${dots}${labels}` +
    `<rect x="430" y="96" width="272" height="316" rx="14" fill="#FFFFFF" stroke="${SLATE_200}"/>` +
    `<text x="450" y="114" font-size="10" font-family="${FONT_MONO}" font-weight="700" fill="${SLATE_600}">ICAR PARAMETER SCORECARD</text>` +
    `${barsSvg}` +
    `<text x="26" y="422" font-size="10" font-family="${FONT_MONO}" fill="${SLATE_600}">Source: ICAR Soil Health Card Standards | RICE agridatakit.plotting</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { overall_index: overall, rating, ph, organic_carbon_pct: oc, nitrogen_kg_ha: n, location },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: axes } },
  };
}

export function plotMandiNetWaterfall(args: Record<string, unknown> = {}): RiceChartResult {
  const commodity = String(args.commodity || 'Tomato');
  const gross = Math.max(400, Number(args.gross_modal_inr_qtl ?? 3120));
  const freight = Math.max(0, Number(args.transport_inr_qtl ?? 240));
  const ambPct = Number(args.ambient_spoilage_pct ?? 22);
  const coldPct = Number(args.cold_spoilage_pct ?? 4);
  const coldFee = Math.max(0, Number(args.cold_fee_inr_qtl ?? 135));

  const ambLoss = Math.round(gross * (ambPct / 100));
  const coldLoss = Math.round(gross * (coldPct / 100));
  const ambientNet = Math.round(gross - freight - ambLoss);
  const riceNet = Math.round(gross - freight - coldLoss - coldFee);
  const uplift = riceNet - ambientNet;

  // Floating true waterfall geometry: baseY = 300, topY = 115
  const baseY = 300;
  const chartH = 175;
  const toY = (v: number) => baseY - (Math.max(0, v) / gross) * chartH;

  const steps = [
    { label: 'Gross Modal', from: 0, to: gross, val: gross, color: '#64748B', tag: `₹${gross.toLocaleString('en-IN')}` },
    { label: 'OSRM Freight', from: gross - freight, to: gross, val: -freight, color: ROSE, tag: `-₹${freight}` },
    { label: `Ambient Heat (${ambPct}%)`, from: ambientNet, to: gross - freight, val: -ambLoss, color: ROSE, tag: `-₹${ambLoss}` },
    { label: 'Ambient Net', from: 0, to: ambientNet, val: ambientNet, color: GOLD_AMBER, tag: `₹${ambientNet.toLocaleString('en-IN')}` },
    { label: `RICE Cold Net (${coldPct}%)`, from: 0, to: riceNet, val: riceNet, color: FOREST_PRIMARY, tag: `₹${riceNet.toLocaleString('en-IN')}` },
  ];

  let gridSvg = '';
  for (const frac of [0.25, 0.5, 0.75, 1.0]) {
    const gy = baseY - chartH * frac;
    const gVal = Math.round(gross * frac);
    gridSvg +=
      `<line x1="62" y1="${gy.toFixed(1)}" x2="684" y2="${gy.toFixed(1)}" stroke="#E2E8F0" stroke-dasharray="3 3"/>` +
      `<text x="54" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="${FONT_MONO}" fill="${SLATE_400}">₹${gVal}</text>`;
  }

  let barsSvg = '';
  steps.forEach((st, idx) => {
    const x = 92 + idx * 118;
    const yTop = toY(st.to);
    const yBot = toY(st.from);
    const h = Math.max(6, yBot - yTop);
    barsSvg +=
      `<rect x="${x}" y="${yTop.toFixed(1)}" width="74" height="${h.toFixed(1)}" rx="7" fill="${st.color}" fill-opacity="0.92"/>` +
      `<text x="${x + 37}" y="${(yTop - 7).toFixed(1)}" text-anchor="middle" font-size="11" font-family="${FONT_MONO}" font-weight="800" fill="${SLATE_900}">${esc(st.tag)}</text>` +
      `<text x="${x + 37}" y="322" text-anchor="middle" font-size="10.5" font-family="${FONT_SANS}" font-weight="700" fill="${SLATE_900}">${esc(st.label)}</text>`;
    if (idx < 3) {
      const nextX = 92 + (idx + 1) * 118;
      const connY = toY(st.from === 0 ? st.to : st.from);
      barsSvg += `<line x1="${x + 74}" y1="${connY.toFixed(1)}" x2="${nextX}" y2="${connY.toFixed(1)}" stroke="${SLATE_400}" stroke-dasharray="3 3" stroke-width="1.2"/>`;
    }
  });

  // Comparison highlight bracket between Ambient Net (idx 3) and RICE Cold Net (idx 4)
  barsSvg += `<rect x="442" y="340" width="232" height="24" rx="12" fill="#DCFCE7" stroke="#86EFAC"/>`;
  barsSvg += `<text x="558" y="356" text-anchor="middle" font-size="10.5" font-family="${FONT_MONO}" font-weight="800" fill="${FOREST_PRIMARY}">Cold Uplift: +₹${uplift.toLocaleString('en-IN')}/q saved</text>`;

  const title = `Mandi Net-Realization Waterfall — ${commodity}`;
  const subtitle = `Floating Q10 Thermal Spoilage vs RICE 10 km Solar Pre-Cooling (+₹${uplift.toLocaleString('en-IN')}/quintal)`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="390" viewBox="0 0 720 390" role="img">` +
    `<rect width="720" height="390" rx="18" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<rect x="0" y="0" width="720" height="76" rx="18" fill="${FOREST_DARK}"/>` +
    `<rect x="0" y="58" width="720" height="18" fill="${FOREST_DARK}"/>` +
    `<text x="26" y="34" font-size="16" font-family="${FONT_SANS}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>` +
    `<text x="26" y="54" font-size="11" font-family="${FONT_SANS}" fill="#A7F3D0">${esc(subtitle)}</text>` +
    `<rect x="540" y="20" width="154" height="34" rx="17" fill="#10B981" fill-opacity="0.22" stroke="#34D399"/>` +
    `<text x="617" y="42" text-anchor="middle" font-size="11.5" font-weight="800" font-family="${FONT_MONO}" fill="#FFFFFF">+₹${uplift.toLocaleString('en-IN')}/q</text>` +
    `${gridSvg}<line x1="62" y1="${baseY}" x2="684" y2="${baseY}" stroke="${SLATE_400}" stroke-width="1.5"/>` +
    `${barsSvg}` +
    `<text x="26" y="362" font-size="10" font-family="${FONT_MONO}" fill="${SLATE_600}">Q10 ambient spoilage: ₹${ambLoss}/q vs cold-chain: ₹${coldLoss} loss + ₹${coldFee} fee</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { gross_modal_inr_qtl: gross, ambient_net_inr_qtl: ambientNet, rice_net_inr_qtl: riceNet, uplift_inr_qtl: uplift },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: steps } },
  };
}

export function plotVraPrescriptionChart(args: Record<string, unknown> = {}): RiceChartResult {
  const crop = String(args.crop || 'Tomato');
  const acres = Number(args.acres ?? 2.4);
  const iot = computeIotVpdAndVra({
    crop,
    acres,
    canopyTempC: Number(args.canopy_temp_c ?? 27.5),
    relativeHumidityPct: Number(args.relative_humidity_pct ?? 82),
    leafWetnessHours: Number(args.leaf_wetness_hours ?? 8),
    soilMoisture15CmPct: Number(args.soil_moisture_15cm_pct ?? 26),
    soilMoisture45CmPct: Number(args.soil_moisture_45cm_pct ?? 31),
  });

  const baseY = 278;
  const maxN = 75;
  const chartH = 148;
  let gridSvg = '';
  for (const val of [0, 25, 50, 75]) {
    const gy = baseY - (val / maxN) * chartH;
    gridSvg +=
      `<line x1="60" y1="${gy.toFixed(1)}" x2="684" y2="${gy.toFixed(1)}" stroke="#E2E8F0" stroke-dasharray="3 3"/>` +
      `<text x="52" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="${FONT_MONO}" fill="${SLATE_400}">${val} kg</text>`;
  }

  let groupsSvg = '';
  iot.vraZones.forEach((z, idx) => {
    const x0 = 96 + idx * 195;
    const bH = Math.max(8, (z.blanketNkgPerAc / maxN) * chartH);
    const vH = Math.max(8, (z.vraNkgPerAc / maxN) * chartH);
    groupsSvg +=
      `<rect x="${x0}" y="${(baseY - bH).toFixed(1)}" width="54" height="${bH.toFixed(1)}" rx="6" fill="#94A3B8"/>` +
      `<text x="${x0 + 27}" y="${(baseY - bH - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-family="${FONT_MONO}" fill="${SLATE_600}">${z.blanketNkgPerAc} kg</text>` +
      `<rect x="${x0 + 64}" y="${(baseY - vH).toFixed(1)}" width="54" height="${vH.toFixed(1)}" rx="6" fill="url(#vraBarGrad)"/>` +
      `<text x="${x0 + 91}" y="${(baseY - vH - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" font-family="${FONT_MONO}" fill="${FOREST_PRIMARY}">${z.vraNkgPerAc} kg</text>` +
      `<text x="${x0 + 59}" y="300" text-anchor="middle" font-size="11.5" font-family="${FONT_SANS}" font-weight="700" fill="${SLATE_900}">${esc(z.zone)}</text>` +
      `<rect x="${x0 + 4}" y="308" width="110" height="20" rx="10" fill="#E0F2FE"/>` +
      `<text x="${x0 + 59}" y="321.5" text-anchor="middle" font-size="9.5" font-family="${FONT_MONO}" font-weight="700" fill="#0369A1">NDVI ${z.ndvi} · ${z.dripMinutesPerDay}m drip</text>`;
  });

  const title = `3-Zone VRA Nitrogen & Micro-Climate VPD — ${crop} (${acres} ac)`;
  const subtitle = `Tetens VPD: ${iot.vpdKpa} kPa · Fungal Risk: ${iot.fungalRiskScore}/100 (${iot.fungalRiskLevel}) · Water Saved: ${iot.waterSavedPct}%`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="390" viewBox="0 0 720 390" role="img">` +
    `<defs><linearGradient id="vraBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#0A3B1E"/></linearGradient></defs>` +
    `<rect width="720" height="390" rx="18" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<rect x="0" y="0" width="720" height="76" rx="18" fill="${FOREST_DARK}"/>` +
    `<rect x="0" y="58" width="720" height="18" fill="${FOREST_DARK}"/>` +
    `<text x="26" y="34" font-size="16" font-family="${FONT_SANS}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>` +
    `<text x="26" y="54" font-size="11" font-family="${FONT_SANS}" fill="#A7F3D0">${esc(subtitle)}</text>` +
    `<rect x="536" y="20" width="158" height="34" rx="17" fill="#DF9F26" fill-opacity="0.22" stroke="#FBBF24"/>` +
    `<text x="615" y="42" text-anchor="middle" font-size="11" font-weight="800" font-family="${FONT_MONO}" fill="#FEF3C7">- ${iot.fertilizerSavedPct}% N Saved</text>` +
    `${gridSvg}<line x1="60" y1="${baseY}" x2="684" y2="${baseY}" stroke="${SLATE_400}" stroke-width="1.5"/>` +
    `${groupsSvg}` +
    `<rect x="26" y="354" width="12" height="12" rx="3" fill="#94A3B8"/>` +
    `<text x="44" y="364" font-size="10.5" font-family="${FONT_SANS}" fill="${SLATE_600}">Blanket Dose (kg N/ac)</text>` +
    `<rect x="195" y="354" width="12" height="12" rx="3" fill="${FOREST_PRIMARY}"/>` +
    `<text x="213" y="364" font-size="10.5" font-family="${FONT_SANS}" font-weight="700" fill="${FOREST_PRIMARY}">RICE VRA Dose (kg N/ac)</text>` +
    `<text x="694" y="364" text-anchor="end" font-size="11" font-weight="800" font-family="${FONT_MONO}" fill="${FOREST_PRIMARY}">Annual Savings: ₹${iot.annualInputSavingsInr.toLocaleString('en-IN')}/yr</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: {
      vpd_kpa: iot.vpdKpa,
      fungal_risk_score: iot.fungalRiskScore,
      water_saved_pct: iot.waterSavedPct,
      fertilizer_saved_pct: iot.fertilizerSavedPct,
      annual_savings_inr: iot.annualInputSavingsInr,
      zones: iot.vraZones,
    },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: iot.vraZones } },
  };
}

export function plotClusterCashflowStack(args: Record<string, unknown> = {}): RiceChartResult {
  const acres = Math.max(1, Math.round(Number(args.scale_acres ?? 30)));
  const layers: Array<[string, number, string]> = [
    ['01 Agrivoltaics Solar (10 kW/ac)', 42000 * acres, GOLD_AMBER],
    ['02 High-Value Crops + Drip', 118000 * acres, EMERALD],
    ['03 10 km Solar Micro-Cold', 36000 * acres, SKY],
    ['04 WHR + T+0 Escrow & Carbon', 29500 * acres, INDIGO],
  ];
  const total = layers.reduce((acc, l) => acc + l[1], 0);
  const farmerRetains = Math.round(total * 0.84);
  const spvShare = Math.round(total * 0.044);
  const riceShare = Math.round(total * 0.036);

  // Horizontal full-width capsule bars for crisp comparison + proportional split band
  let layerBarsSvg = '';
  const maxLayer = Math.max(...layers.map((l) => l[1]));
  layers.forEach(([name, val, color], idx) => {
    const y = 112 + idx * 46;
    const barW = (val / maxLayer) * 340;
    const pct = Math.round((val / total) * 100);
    const lakhs = (val / 100000).toFixed(2);
    layerBarsSvg +=
      `<text x="26" y="${y + 18}" font-size="11.5" font-family="${FONT_SANS}" font-weight="700" fill="${SLATE_900}">${esc(name)}</text>` +
      `<rect x="250" y="${y + 2}" width="340" height="24" rx="8" fill="#E2E8F0"/>` +
      `<rect x="250" y="${y + 2}" width="${Math.max(14, barW).toFixed(1)}" height="24" rx="8" fill="${color}"/>` +
      `<text x="694" y="${y + 18}" text-anchor="end" font-size="11.5" font-family="${FONT_MONO}" font-weight="800" fill="${SLATE_900}">₹${lakhs}L (${pct}%)</text>`;
  });

  // Proportional trust split ribbon at bottom
  let cumX = 26;
  const ribbonW = 668;
  let ribbonSvg = '';
  [
    { label: 'Farmers 84%', pct: 0.84, color: FOREST_PRIMARY },
    { label: 'Infra Ops 8%', pct: 0.08, color: '#64748B' },
    { label: 'Solar/Cold SPV 4.4%', pct: 0.044, color: SKY },
    { label: 'RICE 3.6%', pct: 0.036, color: GOLD_AMBER },
  ].forEach((seg) => {
    const w = seg.pct * ribbonW;
    ribbonSvg += `<rect x="${cumX.toFixed(1)}" y="316" width="${Math.max(4, w).toFixed(1)}" height="22" rx="4" fill="${seg.color}"/>`;
    if (w > 95) {
      ribbonSvg += `<text x="${(cumX + w / 2).toFixed(1)}" y="331" text-anchor="middle" font-size="10" font-family="${FONT_MONO}" font-weight="700" fill="#FFFFFF">${seg.label}</text>`;
    }
    cumX += w;
  });

  const title = `4-Stack Pooled Block Value Flow (${acres}-Acre Scale)`;
  const subtitle = `Gross Annual Value: ₹${(total / 100000).toFixed(2)} L/yr · 100% Patta Land Title Retained by Farming Families`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="390" viewBox="0 0 720 390" role="img">` +
    `<rect width="720" height="390" rx="18" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<rect x="0" y="0" width="720" height="76" rx="18" fill="${FOREST_DARK}"/>` +
    `<rect x="0" y="58" width="720" height="18" fill="${FOREST_DARK}"/>` +
    `<text x="26" y="34" font-size="16" font-family="${FONT_SANS}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>` +
    `<text x="26" y="54" font-size="11" font-family="${FONT_SANS}" fill="#A7F3D0">${esc(subtitle)}</text>` +
    `<rect x="528" y="20" width="166" height="34" rx="17" fill="#10B981" fill-opacity="0.2" stroke="#34D399"/>` +
    `<text x="611" y="42" text-anchor="middle" font-size="11.5" font-weight="800" font-family="${FONT_MONO}" fill="#FFFFFF">₹${(total / 100000).toFixed(1)} L Gross</text>` +
    `${layerBarsSvg}` +
    `<text x="26" y="305" font-size="10.5" font-family="${FONT_MONO}" font-weight="700" fill="${SLATE_600}">TRUST GOVERNANCE SPLIT (ZERO LAND ALIENATION)</text>` +
    `${ribbonSvg}` +
    `<text x="26" y="366" font-size="10.5" font-family="${FONT_MONO}" font-weight="700" fill="${FOREST_PRIMARY}">Farmers Retain ₹${farmerRetains.toLocaleString('en-IN')} (84%) | Cold/Solar SPV ₹${spvShare.toLocaleString('en-IN')} (4.4%) | RICE Take ₹${riceShare.toLocaleString('en-IN')} (3.6%)</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { scale_acres: acres, total_inr: total, farmer_retains_inr: farmerRetains, rice_take_inr: riceShare, layers },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: layers.map((x) => ({ layer: x[0], value_inr: x[1] })) } },
  };
}

export function plotParametricRiskCurve(args: Record<string, unknown> = {}): RiceChartResult {
  const triggerId = (String(args.trigger_id || 'dry_spell_12d') as ParametricTriggerId);
  const sumInsured = Number(args.sum_insured_per_acre_inr ?? 50000);
  const acres = Number(args.acres ?? 2.4);

  let samples = [0, 6, 10, 12, 14, 16, 18, 22];
  let strikeThreshold = 12;
  let unit = 'dry days';
  if (triggerId === 'heatwave_41c_72h') {
    samples = [20, 45, 65, 72, 80, 90, 105, 120];
    strikeThreshold = 72;
    unit = 'hrs >41°C';
  } else if (triggerId === 'cloudburst_85mm') {
    samples = [20, 50, 75, 85, 95, 110, 130, 150];
    strikeThreshold = 85;
    unit = 'mm/24h';
  } else if (triggerId === 'ndvi_drop_22pct') {
    samples = [5, 12, 18, 22, 26, 30, 35, 42];
    strikeThreshold = 22;
    unit = '% NDVI drop';
  }

  const ptsData = samples.map((observedValue) =>
    evaluateParametricInsurance({
      hubName: 'Palamaner',
      crop: 'Tomato',
      acres,
      sumInsuredPerAcreInr: sumInsured,
      triggerId,
      observedValue,
    })
  );

  const minX = samples[0];
  const maxX = samples[samples.length - 1];
  const xLeft = 68;
  const xRight = 680;
  const yTop = 108;
  const yBot = 288;
  const chartW = xRight - xLeft;
  const chartH = yBot - yTop;

  let gridSvg = '';
  for (const pct of [0, 25, 50, 75, 100]) {
    const gy = yBot - (pct / 100) * chartH;
    gridSvg +=
      `<line x1="${xLeft}" y1="${gy.toFixed(1)}" x2="${xRight}" y2="${gy.toFixed(1)}" stroke="#E2E8F0" stroke-dasharray="3 3"/>` +
      `<text x="${xLeft - 10}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="10" font-family="${FONT_MONO}" fill="${SLATE_400}">${pct}%</text>`;
  }

  const strikeX = xLeft + ((strikeThreshold - minX) / Math.max(1, maxX - minX)) * chartW;
  const strikeLine =
    `<line x1="${strikeX.toFixed(1)}" y1="${yTop}" x2="${strikeX.toFixed(1)}" y2="${yBot}" stroke="${ROSE}" stroke-dasharray="5 3" stroke-width="1.8"/>` +
    `<rect x="${(strikeX - 54).toFixed(1)}" y="88" width="108" height="18" rx="9" fill="#FFE4E6"/>` +
    `<text x="${strikeX.toFixed(1)}" y="100.5" text-anchor="middle" font-size="9.5" font-family="${FONT_MONO}" font-weight="800" fill="#BE123C">Strike: ${strikeThreshold} ${unit}</text>`;

  const polyPts: string[] = [];
  let dots = '';
  ptsData.forEach((res, idx) => {
    const val = samples[idx];
    const px = xLeft + ((val - minX) / Math.max(1, maxX - minX)) * chartW;
    const py = yBot - (res.payoutPct / 100) * chartH;
    polyPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    const c = res.triggered ? ROSE : SLATE_600;
    dots +=
      `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${c}" stroke="#FFFFFF" stroke-width="2"/>` +
      `<text x="${px.toFixed(1)}" y="${yBot + 20}" text-anchor="middle" font-size="10" font-family="${FONT_MONO}" fill="${SLATE_600}">${val}</text>`;
    if (res.payoutPct > 0 && idx % 2 === 1) {
      dots += `<text x="${px.toFixed(1)}" y="${(py - 11).toFixed(1)}" text-anchor="middle" font-size="9.5" font-family="${FONT_MONO}" font-weight="800" fill="${ROSE}">${res.payoutPct}%</text>`;
    }
  });

  const areaPts = [`${xLeft},${yBot}`, ...polyPts, `${xRight},${yBot}`];
  const last = ptsData[ptsData.length - 1];
  const title = `Parametric Index Payout Curve — ${triggerId}`;
  const subtitle = `Cover: ₹${Math.round(sumInsured).toLocaleString('en-IN')}/ac × ${acres} ac · Auto-settles in <48h UPI vs 180-day manual CCE`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360" role="img">` +
    `<defs><linearGradient id="payoutAreaGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#10B981" stop-opacity="0.12"/><stop offset="50%" stop-color="#F59E0B" stop-opacity="0.22"/><stop offset="100%" stop-color="#F43F5E" stop-opacity="0.32"/></linearGradient></defs>` +
    `<rect width="720" height="360" rx="18" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<rect x="0" y="0" width="720" height="76" rx="18" fill="${FOREST_DARK}"/>` +
    `<rect x="0" y="58" width="720" height="18" fill="${FOREST_DARK}"/>` +
    `<text x="26" y="34" font-size="16" font-family="${FONT_SANS}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>` +
    `<text x="26" y="54" font-size="11" font-family="${FONT_SANS}" fill="#A7F3D0">${esc(subtitle)}</text>` +
    `<rect x="530" y="20" width="164" height="34" rx="17" fill="#F43F5E" fill-opacity="0.24" stroke="#FDA4AF"/>` +
    `<text x="612" y="42" text-anchor="middle" font-size="11" font-weight="800" font-family="${FONT_MONO}" fill="#FFFFFF">Max ₹${last.totalClaimPayoutInr.toLocaleString('en-IN')}</text>` +
    `${gridSvg}${strikeLine}` +
    `<line x1="${xLeft}" y1="${yBot}" x2="${xRight}" y2="${yBot}" stroke="${SLATE_400}" stroke-width="1.5"/>` +
    `<line x1="${xLeft}" y1="${yTop}" x2="${xLeft}" y2="${yBot}" stroke="${SLATE_400}" stroke-width="1.5"/>` +
    `<polygon points="${areaPts.join(' ')}" fill="url(#payoutAreaGrad)"/>` +
    `<polyline points="${polyPts.join(' ')}" fill="none" stroke="${FOREST_PRIMARY}" stroke-width="3"/>` +
    `${dots}` +
    `<text x="374" y="338" text-anchor="middle" font-size="10.5" font-family="${FONT_MONO}" fill="${SLATE_600}">Observed Trigger Intensity (${unit}) — Red Nodes = Automated Claim Active</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { trigger_id: triggerId, strike_threshold: `${strikeThreshold} ${unit}`, max_payout_pct: last.payoutPct, max_claim_inr: last.totalClaimPayoutInr, series: ptsData },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: ptsData } },
  };
}

export function plotQuboIsingEnergyLandscape(args: Record<string, unknown> = {}): RiceChartResult {
  const problemType = (String(args.problem_type || 'crop_antiglut_qubo') as QuantumProblemType);
  const scaleAcres = Number(args.scale_acres ?? 30);
  const lambdaGlutPenalty = Number(args.lambda_glut_penalty ?? 1.4);

  const q = solveAgriQuantumQubo({
    problemType,
    scaleAcres,
    lambdaGlutPenalty,
    annealingSweeps: Number(args.annealing_sweeps ?? 180),
  });

  const traj = q.trajectory;
  const energies = traj.flatMap((t) => [t.annealEnergy, t.greedyBaselineEnergy]);
  const minE = Math.min(...energies, q.optimalIsingEnergy) - 4;
  const maxE = Math.max(...energies, q.greedyMonocropEnergy) + 4;
  const spanE = Math.max(1, maxE - minE);

  const xL = 72;
  const xR = 682;
  const yT = 104;
  const yB = 264;
  const w = xR - xL;
  const h = yB - yT;

  let gridSvg = '';
  for (const frac of [0, 0.33, 0.66, 1]) {
    const gy = yB - frac * h;
    const eVal = Math.round(minE + frac * spanE);
    gridSvg +=
      `<line x1="${xL}" y1="${gy.toFixed(1)}" x2="${xR}" y2="${gy.toFixed(1)}" stroke="#E2E8F0" stroke-dasharray="3 3"/>` +
      `<text x="${xL - 8}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="${FONT_MONO}" fill="${SLATE_400}">${eVal}</text>`;
  }

  const maxStep = Math.max(1, traj[traj.length - 1]?.step ?? 180);
  const polyPts: string[] = [];
  let greedyY = yT;
  traj.forEach((pt, idx) => {
    const px = xL + (pt.step / maxStep) * w;
    const py = yB - ((pt.annealEnergy - minE) / spanE) * h;
    polyPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    if (idx === 0) greedyY = yB - ((pt.greedyBaselineEnergy - minE) / spanE) * h;
  });

  // 12-Qubit Spin State Matrix cleanly at bottom
  let spinCells = '';
  const bits = q.bitstring.split('');
  bits.forEach((b, i) => {
    const cx = 72 + i * 50.8;
    const active = b === '1';
    spinCells +=
      `<rect x="${cx.toFixed(1)}" y="302" width="44" height="32" rx="7" fill="${active ? FOREST_PRIMARY : '#E2E8F0'}"/>` +
      `<text x="${(cx + 22).toFixed(1)}" y="317" text-anchor="middle" font-size="11" font-family="${FONT_MONO}" font-weight="800" fill="${active ? '#FFFFFF' : SLATE_600}">q${i}=${b}</text>` +
      `<text x="${(cx + 22).toFixed(1)}" y="329" text-anchor="middle" font-size="8" font-family="${FONT_MONO}" fill="${active ? '#A7F3D0' : SLATE_400}">${active ? '|1⟩ ON' : '|0⟩'}</text>`;
  });

  const title = `Quantum Ising / QUBO Convergence — ${q.qubitsRequired} Qubits (QAOA p=${q.qaoaDepthP})`;
  const subtitle = `Optimal Ground Energy H(x*)=${q.optimalIsingEnergy} vs Greedy=${q.greedyMonocropEnergy} · Cluster Profit Uplift: +₹${q.rupeeUpliftInr.toLocaleString('en-IN')}`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="380" viewBox="0 0 720 380" role="img">` +
    `<defs><linearGradient id="quboGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6366F1" stop-opacity="0.30"/><stop offset="100%" stop-color="#10B981" stop-opacity="0.06"/></linearGradient></defs>` +
    `<rect width="720" height="380" rx="18" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<rect x="0" y="0" width="720" height="76" rx="18" fill="${FOREST_DARK}"/>` +
    `<rect x="0" y="58" width="720" height="18" fill="${FOREST_DARK}"/>` +
    `<text x="26" y="34" font-size="15.5" font-family="${FONT_SANS}" font-weight="800" fill="#FFFFFF">${esc(title)}</text>` +
    `<text x="26" y="54" font-size="11" font-family="${FONT_SANS}" fill="#C7D2FE">${esc(subtitle)}</text>` +
    `<rect x="524" y="20" width="170" height="34" rx="17" fill="#6366F1" fill-opacity="0.28" stroke="#A5B4FC"/>` +
    `<text x="609" y="42" text-anchor="middle" font-size="11" font-weight="800" font-family="${FONT_MONO}" fill="#FFFFFF">+₹${q.rupeeUpliftInr.toLocaleString('en-IN')} Uplift</text>` +
    `${gridSvg}` +
    `<line x1="${xL}" y1="${greedyY.toFixed(1)}" x2="${xR}" y2="${greedyY.toFixed(1)}" stroke="${ROSE}" stroke-dasharray="6 4" stroke-width="1.8"/>` +
    `<text x="${xR}" y="${(greedyY - 6).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="${FONT_MONO}" font-weight="700" fill="${ROSE}">Greedy Monocrop Energy (${q.greedyMonocropEnergy})</text>` +
    `<polygon points="${xL},${yB} ${polyPts.join(' ')} ${xR},${yB}" fill="url(#quboGrad)"/>` +
    `<polyline points="${polyPts.join(' ')}" fill="none" stroke="${INDIGO}" stroke-width="3"/>` +
    `<text x="72" y="292" font-size="10" font-family="${FONT_MONO}" font-weight="700" fill="${SLATE_600}">GROUND-STATE BITSTRING |${esc(q.bitstring)}⟩ (12-QUBIT PORTFOLIO REGISTER)</text>` +
    `${spinCells}` +
    `<text x="26" y="362" font-size="10" font-family="${FONT_MONO}" fill="${SLATE_600}">Backend: Simulated Quantum Annealing + Exact 64-State Sweep · Emits OpenQASM 3.0 &amp; Qiskit QAOA</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: {
      qubits_required: q.qubitsRequired,
      optimal_energy: q.optimalIsingEnergy,
      greedy_energy: q.greedyMonocropEnergy,
      rupee_uplift_inr: q.rupeeUpliftInr,
      bitstring: q.bitstring,
      two_qubit_gates: q.twoQubitGateCount,
      qubo_result: q,
    },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: q.trajectory } },
  };
}
