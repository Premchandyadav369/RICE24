/**
 * Zero-dependency vector SVG & Vega-Lite v5 plotting engine for RICE Bharat MCP Studio & SDK.
 * Mirrors `agridatakit.plotting` in Python (`Premchandyadav369/rice-mcp`).
 */

import {
  computeIotVpdAndVra,
  evaluateParametricInsurance,
  type ParametricTriggerId,
} from '@/lib/agritech-absorber-engine';

const FOREST_PRIMARY = '#0A3B1E';
const EMERALD = '#10B981';
const GOLD_AMBER = '#DF9F26';
const SKY = '#0EA5E9';
const ROSE = '#F43F5E';
const SLATE_900 = '#0F172A';
const SLATE_600 = '#475569';
const SLATE_200 = '#E2E8F0';
const CREAM_BG = '#FAF8F2';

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
    { name: 'Soil pH', score: Math.max(15, Math.min(100, 100 - Math.abs(ph - 6.7) * 28)), raw: ph.toFixed(1) },
    { name: 'Org. Carbon', score: Math.max(10, Math.min(100, (oc / 0.85) * 100)), raw: `${oc.toFixed(2)}%` },
    { name: 'Nitrogen (N)', score: Math.max(10, Math.min(100, (n / 340) * 100)), raw: `${Math.round(n)} kg/ha` },
    { name: 'Phosphorus (P)', score: Math.max(10, Math.min(100, (p / 28) * 100)), raw: `${Math.round(p)} kg/ha` },
    { name: 'Potassium (K)', score: Math.max(10, Math.min(100, (k / 260) * 100)), raw: `${Math.round(k)} kg/ha` },
    { name: 'Moisture', score: Math.max(10, Math.min(100, (m / 32) * 100)), raw: `${Math.round(m)}%` },
  ];
  const overall = Math.round((axes.reduce((acc, a) => acc + a.score, 0) / axes.length) * 10) / 10;

  const cx = 320;
  const cy = 215;
  const radius = 125;
  let rings = '';
  for (const pct of [0.25, 0.5, 0.75, 1.0]) {
    const pts = axes.map((_, i) => {
      const ang = ((-90 + i * 60) * Math.PI) / 180;
      return `${(cx + radius * pct * Math.cos(ang)).toFixed(1)},${(cy + radius * pct * Math.sin(ang)).toFixed(1)}`;
    });
    rings += `<polygon points="${pts.join(' ')}" fill="none" stroke="#CBD5E1" stroke-dasharray="3 3" stroke-width="1"/>`;
  }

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
    dots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${FOREST_PRIMARY}" stroke="#FFFFFF" stroke-width="1.5"/>`;

    const lx = cx + (radius + 34) * Math.cos(ang);
    const ly = cy + (radius + 28) * Math.sin(ang);
    const anchor = Math.abs(Math.cos(ang)) < 0.2 ? 'middle' : Math.cos(ang) > 0 ? 'start' : 'end';
    labels +=
      `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="700" fill="${SLATE_900}">${esc(ax.name)}</text>` +
      `<text x="${lx.toFixed(1)}" y="${(ly + 14).toFixed(1)}" text-anchor="${anchor}" font-size="10" font-family="monospace" fill="${FOREST_PRIMARY}">${esc(ax.raw)} (${Math.round(ax.score)}%)</text>`;
  });

  const title = `ICAR Soil Health Radar - ${location}`;
  const subtitle = `Composite Soil Fertility Index: ${overall}/100 (vs ICAR Optimal Target Band)`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img">` +
    `<rect width="640" height="400" rx="16" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<text x="24" y="34" font-size="16" font-weight="800" fill="${FOREST_PRIMARY}">${esc(title)}</text>` +
    `<text x="24" y="53" font-size="11.5" fill="${SLATE_600}">${esc(subtitle)}</text>` +
    `<rect x="480" y="18" width="136" height="28" rx="14" fill="#DCFCE7" stroke="#86EFAC"/>` +
    `<text x="548" y="36" text-anchor="middle" font-size="11.5" font-weight="800" font-family="monospace" fill="${FOREST_PRIMARY}">Index ${overall}/100</text>` +
    `${rings}${axisLines}` +
    `<polygon points="${targetPts.join(' ')}" fill="${GOLD_AMBER}" fill-opacity="0.12" stroke="${GOLD_AMBER}" stroke-width="1.5" stroke-dasharray="4 3"/>` +
    `<polygon points="${actualPts.join(' ')}" fill="${EMERALD}" fill-opacity="0.28" stroke="${FOREST_PRIMARY}" stroke-width="2.5"/>` +
    `${dots}${labels}` +
    `<text x="24" y="380" font-size="10.5" font-family="monospace" fill="${SLATE_600}">Green Solid = Observed Plot | Gold Dashed = ICAR 85% Target Band</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { overall_index: overall, location },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: axes } },
  };
}

export function plotMandiNetWaterfall(args: Record<string, unknown> = {}): RiceChartResult {
  const commodity = String(args.commodity || 'Tomato');
  const gross = Math.max(200, Number(args.gross_modal_inr_qtl ?? 3120));
  const freight = Math.max(0, Number(args.transport_inr_qtl ?? 240));
  const ambPct = Number(args.ambient_spoilage_pct ?? 22);
  const coldPct = Number(args.cold_spoilage_pct ?? 4);
  const coldFee = Math.max(0, Number(args.cold_fee_inr_qtl ?? 135));

  const ambLoss = Math.round(gross * (ambPct / 100));
  const coldLoss = Math.round(gross * (coldPct / 100));
  const ambientNet = Math.round(gross - freight - ambLoss);
  const riceNet = Math.round(gross - freight - coldLoss - coldFee);
  const uplift = riceNet - ambientNet;

  const bars: Array<[string, number, string]> = [
    ['Gross Mandi Modal', gross, '#64748B'],
    ['OSRM Haulage Deducted', -freight, ROSE],
    [`Ambient Heat Loss (${ambPct}%)`, -ambLoss, ROSE],
    ['Ambient Net in Hand', ambientNet, GOLD_AMBER],
    [`RICE Micro-Cold Net (${coldPct}%)`, riceNet, FOREST_PRIMARY],
  ];
  const maxVal = Math.max(gross, riceNet, 1);
  let rowsSvg = '';
  bars.forEach(([lbl, val, color], idx) => {
    const y = 95 + idx * 50;
    const w = Math.max(8, (Math.abs(val) / maxVal) * 320);
    const txt = val >= 0 ? `Rs ${Math.round(val).toLocaleString('en-IN')}/q` : `-Rs ${Math.abs(Math.round(val)).toLocaleString('en-IN')}/q`;
    rowsSvg +=
      `<text x="24" y="${y + 18}" font-size="11.5" font-weight="600" fill="${SLATE_900}">${esc(lbl)}</text>` +
      `<rect x="210" y="${y}" width="${w.toFixed(1)}" height="26" rx="6" fill="${color}"/>` +
      `<text x="${(220 + w).toFixed(1)}" y="${y + 17}" font-size="11.5" font-weight="800" font-family="monospace" fill="${SLATE_900}">${esc(txt)}</text>`;
  });

  const title = `Mandi Net-Realization Waterfall - ${commodity}`;
  const subtitle = `RICE 10 km Solar Micro-Cold preserves +Rs ${uplift.toLocaleString('en-IN')}/quintal over ambient dumping`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 365" role="img">` +
    `<rect width="660" height="365" rx="16" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<text x="24" y="34" font-size="16" font-weight="800" fill="${FOREST_PRIMARY}">${esc(title)}</text>` +
    `<text x="24" y="53" font-size="11.5" fill="${SLATE_600}">${esc(subtitle)}</text>` +
    `<rect x="468" y="18" width="168" height="28" rx="14" fill="#DCFCE7" stroke="#86EFAC"/>` +
    `<text x="552" y="36" text-anchor="middle" font-size="11" font-weight="800" font-family="monospace" fill="${FOREST_PRIMARY}">+Rs ${uplift.toLocaleString('en-IN')}/q Protected</text>` +
    `${rowsSvg}</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { ambient_net_inr_qtl: ambientNet, rice_net_inr_qtl: riceNet, uplift_inr_qtl: uplift },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: bars.map((b) => ({ stage: b[0], inr_per_qtl: b[1] })) } },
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

  let groupsSvg = '';
  iot.vraZones.forEach((z, idx) => {
    const x0 = 75 + idx * 185;
    const bH = (z.blanketNkgPerAc / 65) * 145;
    const vH = (z.vraNkgPerAc / 65) * 145;
    const yBase = 260;
    groupsSvg +=
      `<rect x="${x0}" y="${(yBase - bH).toFixed(1)}" width="46" height="${bH.toFixed(1)}" rx="5" fill="#94A3B8"/>` +
      `<text x="${x0 + 23}" y="${(yBase - bH - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-family="monospace" fill="${SLATE_600}">${z.blanketNkgPerAc}</text>` +
      `<rect x="${x0 + 54}" y="${(yBase - vH).toFixed(1)}" width="46" height="${vH.toFixed(1)}" rx="5" fill="${FOREST_PRIMARY}"/>` +
      `<text x="${x0 + 77}" y="${(yBase - vH - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" font-family="monospace" fill="${FOREST_PRIMARY}">${z.vraNkgPerAc}</text>` +
      `<text x="${x0 + 50}" y="280" text-anchor="middle" font-size="11" font-weight="700" fill="${SLATE_900}">${esc(z.zone)}</text>` +
      `<text x="${x0 + 50}" y="295" text-anchor="middle" font-size="10" font-family="monospace" fill="${SKY}">NDVI ${z.ndvi} | ${z.dripMinutesPerDay}m drip</text>`;
  });

  const title = `3-Zone VRA Nitrogen & Micro-Climate VPD - ${crop} (${acres} ac)`;
  const subtitle = `Tetens VPD ${iot.vpdKpa} kPa | Fungal Risk ${iot.fungalRiskScore}/100 (${iot.fungalRiskLevel}) | Saves ${iot.fertilizerSavedPct}% N & ${iot.waterSavedPct}% Water`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 345" role="img">` +
    `<rect width="640" height="345" rx="16" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<text x="24" y="34" font-size="15.5" font-weight="800" fill="${FOREST_PRIMARY}">${esc(title)}</text>` +
    `<text x="24" y="53" font-size="11" fill="${SLATE_600}">${esc(subtitle)}</text>` +
    `<line x1="45" y1="260" x2="600" y2="260" stroke="${SLATE_200}" stroke-width="1.5"/>` +
    `${groupsSvg}` +
    `<rect x="24" y="314" width="12" height="12" rx="3" fill="#94A3B8"/>` +
    `<text x="42" y="324" font-size="10.5" fill="${SLATE_600}">Blanket Dose (kg N/ac)</text>` +
    `<rect x="195" y="314" width="12" height="12" rx="3" fill="${FOREST_PRIMARY}"/>` +
    `<text x="213" y="324" font-size="10.5" font-weight="700" fill="${FOREST_PRIMARY}">RICE VRA Dose (kg N/ac)</text>` +
    `<text x="615" y="324" text-anchor="end" font-size="10.5" font-weight="800" font-family="monospace" fill="${FOREST_PRIMARY}">Est. Saved: Rs ${iot.annualInputSavingsInr.toLocaleString('en-IN')}/yr</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: iot as unknown as Record<string, unknown>,
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: iot.vraZones } },
  };
}

export function plotClusterCashflowStack(args: Record<string, unknown> = {}): RiceChartResult {
  const acres = Math.max(1, Math.round(Number(args.scale_acres ?? 30)));
  const layers: Array<[string, number, string]> = [
    ['01 Agrivoltaics Solar (10 kW/ac)', 42000 * acres, GOLD_AMBER],
    ['02 High-Value Crops + Drip', 118000 * acres, EMERALD],
    ['03 10 km Solar Micro-Cold', 36000 * acres, SKY],
    ['04 WHR + T+0 Escrow & Carbon', 29500 * acres, '#6366F1'],
  ];
  const total = layers.reduce((acc, l) => acc + l[1], 0);
  const farmerRetains = Math.round(total * 0.84);
  const spvShare = Math.round(total * 0.044);
  const riceShare = Math.round(total * 0.036);

  let barsSvg = '';
  let cumX = 30;
  const totalW = 580;
  layers.forEach(([, val, color]) => {
    const segW = (val / total) * totalW;
    barsSvg += `<rect x="${cumX.toFixed(1)}" y="110" width="${Math.max(6, segW).toFixed(1)}" height="44" rx="4" fill="${color}"/>`;
    cumX += segW;
  });

  let legendSvg = '';
  layers.forEach(([name, val, color], idx) => {
    const rowY = 185 + idx * 28;
    const lakhs = (val / 100000).toFixed(2);
    legendSvg +=
      `<rect x="30" y="${rowY}" width="12" height="12" rx="3" fill="${color}"/>` +
      `<text x="50" y="${rowY + 10}" font-size="11.5" font-weight="600" fill="${SLATE_900}">${esc(name)}</text>` +
      `<text x="610" y="${rowY + 10}" text-anchor="end" font-size="11.5" font-weight="800" font-family="monospace" fill="${FOREST_PRIMARY}">Rs ${lakhs} L</text>`;
  });

  const title = `4-Stack Pooled Block Value Flow (${acres}-Acre Scale)`;
  const subtitle = `Total Gross Value: Rs ${(total / 100000).toFixed(2)} L/yr | Farmer (84%): Rs ${(farmerRetains / 100000).toFixed(2)} L | RICE (3.6%): Rs ${(riceShare / 100000).toFixed(2)} L`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" role="img">` +
    `<rect width="640" height="340" rx="16" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<text x="24" y="34" font-size="16" font-weight="800" fill="${FOREST_PRIMARY}">${esc(title)}</text>` +
    `<text x="24" y="54" font-size="11" fill="${SLATE_600}">${esc(subtitle)}</text>` +
    `<text x="30" y="96" font-size="11" font-family="monospace" font-weight="700" fill="${SLATE_600}">PROPORTIONAL 4-LAYER COMPOUNDING SHARE (100% PATTA TITLE RETAINED BY FARMERS)</text>` +
    `${barsSvg}${legendSvg}` +
    `<rect x="30" y="302" width="580" height="24" rx="8" fill="#DCFCE7"/>` +
    `<text x="320" y="318" text-anchor="middle" font-size="10.5" font-weight="800" font-family="monospace" fill="${FOREST_PRIMARY}">Split: Farmer Rs ${farmerRetains.toLocaleString('en-IN')} (84%) | Cold/Solar SPV Rs ${spvShare.toLocaleString('en-IN')} (4.4%) | RICE Rs ${riceShare.toLocaleString('en-IN')} (3.6%)</text>` +
    `</svg>`;

  return {
    title,
    subtitle,
    svg,
    metrics: { scale_acres: acres, total_inr: total, farmer_retains_inr: farmerRetains, rice_take_inr: riceShare },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: layers.map((x) => ({ layer: x[0], value_inr: x[1] })) } },
  };
}

export function plotParametricRiskCurve(args: Record<string, unknown> = {}): RiceChartResult {
  const triggerId = (String(args.trigger_id || 'dry_spell_12d') as ParametricTriggerId);
  const sumInsured = Number(args.sum_insured_per_acre_inr ?? 50000);
  const acres = Number(args.acres ?? 2.4);

  let samples = [0, 6, 10, 12, 14, 16, 18, 22];
  if (triggerId === 'heatwave_41c_72h') samples = [20, 45, 65, 72, 80, 90, 105, 120];
  else if (triggerId === 'cloudburst_85mm') samples = [20, 50, 75, 85, 95, 110, 130, 150];
  else if (triggerId === 'ndvi_drop_22pct') samples = [5, 12, 18, 22, 26, 30, 35, 42];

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
  const polyPts: string[] = [];
  let dots = '';
  ptsData.forEach((res, idx) => {
    const val = samples[idx];
    const px = 60 + ((val - minX) / Math.max(1, maxX - minX)) * 520;
    const py = 250 - (res.payoutPct / 100) * 165;
    polyPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    const c = res.triggered ? ROSE : SLATE_600;
    dots +=
      `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>` +
      `<text x="${px.toFixed(1)}" y="270" text-anchor="middle" font-size="10" font-family="monospace" fill="${SLATE_600}">${val}</text>`;
  });

  const title = `Parametric Weather/NDVI Auto-Payout Curve (${triggerId})`;
  const subtitle = `Cover: Rs ${Math.round(sumInsured).toLocaleString('en-IN')}/ac x ${acres} ac | Auto-settles in <48h UPI vs 180-day manual CCE`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 315" role="img">` +
    `<rect width="640" height="315" rx="16" fill="${CREAM_BG}" stroke="${SLATE_200}"/>` +
    `<text x="24" y="34" font-size="15.5" font-weight="800" fill="${FOREST_PRIMARY}">${esc(title)}</text>` +
    `<text x="24" y="53" font-size="11" fill="${SLATE_600}">${esc(subtitle)}</text>` +
    `<line x1="60" y1="250" x2="585" y2="250" stroke="${SLATE_200}" stroke-width="1.5"/>` +
    `<line x1="60" y1="85" x2="60" y2="250" stroke="${SLATE_200}" stroke-width="1.5"/>` +
    `<polyline points="${polyPts.join(' ')}" fill="none" stroke="${FOREST_PRIMARY}" stroke-width="3"/>` +
    `${dots}` +
    `<text x="320" y="295" text-anchor="middle" font-size="10.5" font-family="monospace" fill="${SLATE_600}">Observed Strike Parameter (Trigger Active = Red Nodes)</text>` +
    `</svg>`;

  const last = ptsData[ptsData.length - 1];
  return {
    title,
    subtitle,
    svg,
    metrics: { max_payout_pct: last.payoutPct, max_claim_inr: last.totalClaimPayoutInr },
    vega_lite_spec: { $schema: 'https://vega.github.io/schema/vega-lite/v5.json', title, data: { values: ptsData } },
  };
}
