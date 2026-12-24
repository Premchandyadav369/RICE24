'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Cpu,
  Download,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  SunMedium,
  ThermometerSnowflake,
  Wrench,
  Zap,
} from 'lucide-react';

type HardwareAssetId = 'cold_pod' | 'spray_drone' | 'assay_rig';

interface HardwareAssetSpec {
  id: HardwareAssetId;
  code: string;
  name: string;
  category: string;
  tagline: string;
  cadTool: string;
  simTool: string;
  grossUnitCostInr: number;
  subsidyPct: number;
  riceSoftwareTakeInrYr: number;
  bom: Array<{ part: string; spec: string; costInr: number }>;
  spicePowerNote: string;
  mujocoSnippet: string;
  build123dSnippet: string;
}

const HARDWARE_CATALOG: HardwareAssetSpec[] = [
  {
    id: 'cold_pod',
    code: 'RICE-COLD-10KW',
    name: '10 kW Agrivoltaic Solar Micro-Cold Hub (1,200 Crates)',
    category: 'Clean Energy + Cold-Chain Anchor',
    tagline: '20 ft insulated PUF chamber under elevated bifacial PV canopy with PCM thermal bank for 48h zero-grid autonomy.',
    cadTool: 'Build123d Parametric STEP + Thermal Wall Shell',
    simTool: 'SPICE 48V BLDC Drive + Open-Meteo GHI Thermal Model',
    grossUnitCostInr: 1450000,
    subsidyPct: 60,
    riceSoftwareTakeInrYr: 385000,
    bom: [
      { part: 'Bifacial 10 kWp Elevated Solar Array + MPPT', spec: '22 × 455Wp panels · 48V DC bus · PM-KUSUM ready', costInr: 490000 },
      { part: 'PUF 120mm Insulated Cold Chamber (20 ft)', spec: '1,200 crate capacity (~26.4 MT) · Stainless rack rails', costInr: 520000 },
      { part: '48V Variable-Speed BLDC Condensing + PCM Bank', spec: '1.5°C–14°C PID hold · 48h phase-change autonomy', costInr: 345000 },
      { part: 'RICE LoRaWAN Temp/RH/Door/e-NWR Telemetry Box', spec: 'ESP32-S3 + BME280 × 4 + RS-485 energy meter', costInr: 95000 },
    ],
    spicePowerNote: 'Peak cooling draw 3.8 kW; 10 kWp GCR-30% array yields ~46 kWh/day (1.9x demand headroom + surplus bore pumping).',
    build123dSnippet: `from build123d import *

# RICE-COLD-10KW Parametric Micro-Cold Chamber + Elevated Solar Canopy
L_CHAMBER, W_CHAMBER, H_CHAMBER = 6058.0, 2438.0, 2591.0  # 20ft ISO container mm
WALL_T = 120.0  # PUF insulation thickness

with BuildPart() as cold_hub:
    Box(L_CHAMBER, W_CHAMBER, H_CHAMBER)
    offset(amount=-WALL_T, openings=cold_hub.faces().sort_by(Axis.X).last)
    # Elevated Agrivoltaic Canopy Frame (+1.2m air gap above roof)
    with Locations((0, 0, H_CHAMBER / 2 + 1200)):
        Box(L_CHAMBER + 1200, W_CHAMBER + 1400, 45)

export_step(cold_hub.part, "rice_solar_cold_10kw.step")`,
    mujocoSnippet: `<mujoco model="rice_solar_cold_hub">
  <option gravity="0 0 -9.81" timestep="0.002"/>
  <worldbody>
    <geom type="plane" size="12 12 0.1" rgba="0.88 0.92 0.88 1"/>
    <body name="cold_pod_body" pos="0 0 1.3">
      <geom type="box" size="3.03 1.22 1.29" mass="2400" rgba="0.92 0.96 0.94 1"/>
      <body name="pv_canopy" pos="0 0 1.9">
        <geom type="box" size="3.6 1.9 0.03" mass="220" rgba="0.08 0.22 0.42 1"/>
      </body>
      <body name="chamber_door" pos="3.05 0 0">
        <joint name="door_hinge" type="hinge" axis="0 0 1" pos="0 -1.1 0" range="0 1.9"/>
        <geom type="box" size="0.06 1.1 1.15" mass="65" rgba="0.06 0.35 0.2 1"/>
      </body>
    </body>
  </worldbody>
  <actuator>
    <position name="door_latch_ctrl" joint="door_hinge" kp="180" kv="24"/>
  </actuator>
</mujoco>`,
  },
  {
    id: 'spray_drone',
    code: 'RICE-DRONE-10L',
    name: 'DGCA-Compliant 10L Autonomous Orchard & Paddy Drone',
    category: 'Precision Robotics & Bio-IPM',
    tagline: 'Foldable 1,680mm carbon quadrotor with terrain-following LiDAR & MCP wind-drift lockout (>14 km/h).',
    cadTool: 'Build123d Carbon Boom + Peristaltic Nozzle Manifold',
    simTool: 'MuJoCo 6-DOF Flight + Slosh-Damped Tank Dynamics',
    grossUnitCostInr: 420000,
    subsidyPct: 50,
    riceSoftwareTakeInrYr: 168000,
    bom: [
      { part: 'T700 Carbon Foldable Frame + 4× KV130 Brushless', spec: '1,680mm wheelbase · IP67 sealed ESCs', costInr: 145000 },
      { part: '10L Quick-Swap Bio-Tank + Dual Peristaltic Pumps', spec: 'Rotary CDA mist nozzles (100–250 micron)', costInr: 68000 },
      { part: '2× 6S 22Ah LiPo Smart Packs + Field Solar Charger', spec: '18 min/sortie · 1.8 acres per battery pack', costInr: 92000 },
      { part: 'RTK-GNSS + mmWave Terrain Radar + Flight Controller', spec: 'Sub-10 cm canopy contour tracking', costInr: 115000 },
    ],
    spicePowerNote: 'Hover/spray continuous draw 64A @ 44.4V (~2.84 kW); MCP weather API locks takeoff if local wind > 14 km/h.',
    build123dSnippet: `from build123d import *

# RICE-DRONE-10L Carbon Chassis + Bio-Spray Tank
with BuildPart() as drone:
    Cylinder(radius=190, height=75)  # Central avionics hub
    with PolarLocations(radius=420, count=4, start_angle=45):
        Box(640, 28, 28)  # T700 carbon arms
    with Locations((0, 0, -110)):
        Box(240, 210, 180)  # 10L quick-swap peristaltic tank

export_step(drone.part, "rice_drone_10l.step")`,
    mujocoSnippet: `<mujoco model="rice_drone_10l">
  <option gravity="0 0 -9.81" timestep="0.002"/>
  <worldbody>
    <geom type="plane" size="25 25 0.1" rgba="0.86 0.91 0.84 1"/>
    <body name="drone_chassis" pos="0 0 2.5">
      <freejoint name="root_6dof"/>
      <geom type="cylinder" size="0.19 0.04" mass="4.2" rgba="0.12 0.15 0.18 1"/>
      <geom name="tank_10l" type="box" pos="0 0 -0.14" size="0.12 0.10 0.09" mass="10.0" rgba="0.05 0.45 0.65 1"/>
      <site name="thruster_fl" pos="0.52 0.52 0.05"/>
      <site name="thruster_fr" pos="0.52 -0.52 0.05"/>
      <site name="thruster_rl" pos="-0.52 0.52 0.05"/>
      <site name="thruster_rr" pos="-0.52 -0.52 0.05"/>
    </body>
  </worldbody>
  <actuator>
    <general site="thruster_fl" gear="0 0 1 0 0 0.02" ctrlrange="0 85"/>
    <general site="thruster_fr" gear="0 0 1 0 0 -0.02" ctrlrange="0 85"/>
    <general site="thruster_rl" gear="0 0 1 0 0 -0.02" ctrlrange="0 85"/>
    <general site="thruster_rr" gear="0 0 1 0 0 0.02" ctrlrange="0 85"/>
  </actuator>
</mujoco>`,
  },
  {
    id: 'assay_rig',
    code: 'RICE-ASSAY-V2',
    name: 'Collection-Gate Smart Assay, Brix Camera & NPK Rig',
    category: 'Edge Vision & Ground-Truth QC',
    tagline: 'Portable solar packhouse station locking pre-dispatch Grade-A Brix/moisture seals before truck departure.',
    cadTool: 'Build123d IP67 Probe + Conveyor Hood Enclosure',
    simTool: 'PlantVillage/IP102 Edge Inference + Load-Cell Calibration',
    grossUnitCostInr: 135000,
    subsidyPct: 40,
    riceSoftwareTakeInrYr: 142000,
    bom: [
      { part: '300 kg Crate Load-Cell Platform + RS-232 Bridge', spec: '±20g certified legal metrology interface', costInr: 36000 },
      { part: 'Overhead CRI-95 LED Lightbox + 12MP Global Shutter', spec: 'Runs RICE 28-class surface blemish/lesion CV', costInr: 44000 },
      { part: 'RS-485 Soil NPK + pH + EC Probe & Moisture Spear', spec: '316L stainless tines · Modbus RTU over LoRa', costInr: 32000 },
      { part: 'Edge Jetson/ARM Terminal + T+0 UPI QR Thermal Slip', spec: 'Offline IndexedDB sync + QCS seal hash', costInr: 23000 },
    ],
    spicePowerNote: 'Avg draw 24W on 24V LiFePO4 pack (36h field autonomy from a single 100W briefcase solar panel).',
    build123dSnippet: `from build123d import *

# RICE-ASSAY-V2 Collection-Gate Vision Lightbox + Crate Weighbridge
with BuildPart() as assay_rig:
    Box(750, 620, 90)  # Steel load-cell weighbridge base
    with Locations((0, 0, 420)):
        Box(620, 520, 45)  # Overhead CRI-95 camera + lighting hood
    with Locations((-280, -230, 220), (280, -230, 220), (-280, 230, 220), (280, 230, 220)):
        Cylinder(radius=18, height=440)  # 4 stainless stanchions

export_step(assay_rig.part, "rice_assay_rig_v2.step")`,
    mujocoSnippet: `<mujoco model="rice_assay_station">
  <option gravity="0 0 -9.81" timestep="0.002"/>
  <worldbody>
    <geom type="plane" size="5 5 0.1" rgba="0.93 0.94 0.92 1"/>
    <body name="weighbridge_deck" pos="0 0 0.06">
      <joint name="load_cell_z" type="slide" axis="0 0 1" stiffness="45000" damping="320" range="-0.02 0.02"/>
      <geom type="box" size="0.38 0.31 0.045" mass="18" rgba="0.2 0.24 0.27 1"/>
    </body>
    <body name="crate_sample" pos="0 0 0.28">
      <freejoint/>
      <geom type="box" size="0.26 0.18 0.15" mass="22.0" rgba="0.85 0.22 0.18 1"/>
    </body>
  </worldbody>
</mujoco>`,
  },
];

interface Point3D {
  x: number;
  y: number;
  z: number;
}

function projectBoxEdges(
  cx: number,
  cy: number,
  cz: number,
  sx: number,
  sy: number,
  sz: number,
  yaw: number,
  pitch: number
): Array<[Point3D, Point3D]> {
  const hx = sx / 2;
  const hy = sy / 2;
  const hz = sz / 2;
  const raw: Point3D[] = [
    { x: cx - hx, y: cy - hy, z: cz - hz },
    { x: cx + hx, y: cy - hy, z: cz - hz },
    { x: cx + hx, y: cy + hy, z: cz - hz },
    { x: cx - hx, y: cy + hy, z: cz - hz },
    { x: cx - hx, y: cy - hy, z: cz + hz },
    { x: cx + hx, y: cy - hy, z: cz + hz },
    { x: cx + hx, y: cy + hy, z: cz + hz },
    { x: cx - hx, y: cy + hy, z: cz + hz },
  ];
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const pts = raw.map((p) => {
    const x1 = p.x * cosY - p.y * sinY;
    const y1 = p.x * sinY + p.y * cosY;
    const z1 = p.z;
    const y2 = y1 * cosP - z1 * sinP;
    const z2 = y1 * sinP + z1 * cosP;
    return { x: x1, y: y2, z: z2 };
  });

  const pairs = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return pairs.map(([a, b]) => [pts[a], pts[b]]);
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function InvestorHardwareRoboticsSlide() {
  const [selectedId, setSelectedId] = useState<HardwareAssetId>('cold_pod');
  const [autoSpin, setAutoSpin] = useState(true);
  const [yaw, setYaw] = useState(0.65);
  const [pitch, setPitch] = useState(0.48);
  const [clusterUnits, setClusterUnits] = useState(18);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const asset = useMemo(
    () => HARDWARE_CATALOG.find((h) => h.id === selectedId) || HARDWARE_CATALOG[0],
    [selectedId]
  );

  const netCapexAfterSubsidy = Math.round(asset.grossUnitCostInr * (1 - asset.subsidyPct / 100));
  const paybackMonths = Math.max(
    6,
    Math.round((netCapexAfterSubsidy / Math.max(1, asset.riceSoftwareTakeInrYr)) * 12)
  );
  const networkArrCr = Number(((clusterUnits * asset.riceSoftwareTakeInrYr) / 1e7).toFixed(2));

  useEffect(() => {
    let rafId = 0;
    const render = () => {
      if (autoSpin && !draggingRef.current.active) {
        setYaw((y) => (y + 0.008) % (Math.PI * 2));
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle CAD grid backdrop
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.09)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= w; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy <= h; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const scale = 56;
    const originX = w / 2;
    const originY = h * 0.56;

    const drawVolume = (
      cx: number,
      cy: number,
      cz: number,
      sx: number,
      sy: number,
      sz: number,
      stroke: string,
      width = 1.8
    ) => {
      const edges = projectBoxEdges(cx, cy, cz, sx, sy, sz, yaw, pitch);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      for (const [p1, p2] of edges) {
        const px1 = originX + p1.x * scale;
        const py1 = originY - p1.z * scale - p1.y * 0.25 * scale;
        const px2 = originX + p2.x * scale;
        const py2 = originY - p2.z * scale - p2.y * 0.25 * scale;
        ctx.beginPath();
        ctx.moveTo(px1, py1);
        ctx.lineTo(px2, py2);
        ctx.stroke();
      }
    };

    if (selectedId === 'cold_pod') {
      // Base insulated cold chamber
      drawVolume(0, 0, 0, 3.2, 1.45, 1.35, '#34d399', 2);
      // Condenser/compressor pack
      drawVolume(-1.95, 0, -0.1, 0.65, 1.15, 1.1, '#fbbf24', 1.8);
      // 4 canopy stanchions
      drawVolume(-1.55, -0.8, 0.85, 0.1, 0.1, 1.65, '#94a3b8', 1.2);
      drawVolume(1.55, -0.8, 0.85, 0.1, 0.1, 1.65, '#94a3b8', 1.2);
      drawVolume(-1.55, 0.8, 0.85, 0.1, 0.1, 1.65, '#94a3b8', 1.2);
      drawVolume(1.55, 0.8, 0.85, 0.1, 0.1, 1.65, '#94a3b8', 1.2);
      // Elevated 10 kWp Bifacial PV Canopy
      drawVolume(0, 0, 1.65, 3.9, 2.0, 0.08, '#38bdf8', 2.2);
    } else if (selectedId === 'spray_drone') {
      // Central flight hub + 10L tank
      drawVolume(0, 0, 0.2, 0.85, 0.85, 0.35, '#34d399', 2.1);
      drawVolume(0, 0, -0.35, 0.68, 0.56, 0.58, '#38bdf8', 1.9);
      // 4 radial booms & rotor rings
      for (const [bx, by] of [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]]) {
        drawVolume(bx * 0.55, by * 0.55, 0.2, Math.abs(bx) + 0.15, 0.14, 0.12, '#cbd5e1', 1.5);
        drawVolume(bx, by, 0.36, 0.95, 0.95, 0.06, '#fbbf24', 1.8);
      }
      // Landing skids
      drawVolume(0, -0.65, -0.82, 1.6, 0.08, 0.08, '#94a3b8', 1.6);
      drawVolume(0, 0.65, -0.82, 1.6, 0.08, 0.08, '#94a3b8', 1.6);
    } else {
      // Weighbridge base + crate + CRI-95 vision hood
      drawVolume(0, 0, -0.75, 2.4, 1.85, 0.26, '#94a3b8', 2);
      drawVolume(0, 0, -0.25, 1.25, 0.9, 0.68, '#fbbf24', 1.9);
      for (const [sx, sy] of [[-1.0, -0.78], [1.0, -0.78], [-1.0, 0.78], [1.0, 0.78]]) {
        drawVolume(sx, sy, 0.25, 0.1, 0.1, 1.9, '#cbd5e1', 1.3);
      }
      drawVolume(0, 0, 1.22, 2.1, 1.65, 0.18, '#34d399', 2.2);
    }
  }, [yaw, pitch, selectedId]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#071D12] via-[#0A2E1E] to-slate-950 p-5 sm:p-6 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <Cpu className="h-3.5 w-3.5" />
              Physical-AI, Build123d Hardware CAD &amp; MuJoCo Sim-to-Real Lab
            </div>
            <h3 className="mt-2.5 text-lg sm:text-xl font-extrabold text-white">
              Software Alone Can&apos;t Cool a Tomato or Spray an Orchard — Hardware Is Our Physical Moat
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Every 600-acre cluster anchors to 3 proprietary hardware kits designed parametrically in <strong>Build123d STEP</strong> and verified in <strong>MuJoCo Physics + SPICE Power Simulation</strong>. Community Trusts &amp; PM-KUSUM 60% subsidies fund capex while RICE clips recurring SaaS + fintech cashflows.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            {HARDWARE_CATALOG.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                  item.id === selectedId
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                }`}
              >
                <div className="font-mono text-[10px] opacity-80">{item.code}</div>
                <div>{item.id === 'cold_pod' ? 'Solar Micro-Cold' : item.id === 'spray_drone' ? '10L Agri-Drone' : 'Assay & NPK Rig'}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive 3D CAD Viewport + Economics & BOM */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Live Interactive 3D CAD Viewport */}
        <div className="lg:col-span-6 rounded-2xl border border-emerald-900/20 bg-[#06130C] p-4 text-white flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                INTERACTIVE 3D CAD &amp; MJCF WIREFRAME INSPECTOR
              </div>
              <div className="text-xs font-bold text-white">{asset.name}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-800 bg-emerald-950/60 px-2.5 py-1 font-mono text-[10px] text-emerald-200 hover:bg-emerald-900"
              >
                {autoSpin ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {autoSpin ? 'Pause Spin' : 'Auto-Orbit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setYaw(0.65);
                  setPitch(0.48);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10px] text-slate-300 hover:bg-slate-800"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={520}
            height={290}
            onPointerDown={(e) => {
              draggingRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current.active) return;
              const dx = e.clientX - draggingRef.current.lastX;
              const dy = e.clientY - draggingRef.current.lastY;
              draggingRef.current.lastX = e.clientX;
              draggingRef.current.lastY = e.clientY;
              setYaw((y) => y + dx * 0.01);
              setPitch((p) => Math.max(-1.2, Math.min(1.2, p + dy * 0.01)));
            }}
            onPointerUp={() => {
              draggingRef.current.active = false;
            }}
            onPointerLeave={() => {
              draggingRef.current.active = false;
            }}
            className="w-full h-64 rounded-xl border border-emerald-900/60 bg-[#040D08] cursor-grab active:cursor-grabbing"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-mono text-slate-400">Drag canvas to orbit 3D geometry</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadTextFile(`${asset.code.toLowerCase()}_cad.py`, asset.build123dSnippet)}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-[10px] font-bold text-white hover:bg-emerald-500"
              >
                <Download className="h-3 w-3" />
                Build123d CAD (.py)
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile(`${asset.code.toLowerCase()}_mujoco.xml`, asset.mujocoSnippet)}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 font-mono text-[10px] font-bold text-sky-200 hover:bg-sky-500/25"
              >
                <Download className="h-3 w-3" />
                MuJoCo MJCF (.xml)
              </button>
            </div>
          </div>
        </div>

        {/* Right: Unit BOM, SPICE Budget & Asset-Light SPV Economics */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0A3B1E]">
                <Wrench className="h-4 w-4 text-emerald-700" />
                Hardware BOM &amp; Subsidy-Leveraged SPV Capex
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                {asset.subsidyPct}% Subsidy Eligible
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200">
                <div className="text-[10px] text-slate-500">Gross Unit Capex</div>
                <div className="font-mono text-sm font-extrabold text-slate-900">
                  ₹{(asset.grossUnitCostInr / 100000).toFixed(2)} L
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-2.5 border border-emerald-200">
                <div className="text-[10px] text-emerald-800">Net FPO Cost ({100 - asset.subsidyPct}%)</div>
                <div className="font-mono text-sm font-extrabold text-[#0A3B1E]">
                  ₹{(netCapexAfterSubsidy / 100000).toFixed(2)} L
                </div>
              </div>
              <div className="rounded-xl bg-amber-50 p-2.5 border border-amber-200">
                <div className="text-[10px] text-amber-900">Hardware Payback</div>
                <div className="font-mono text-sm font-extrabold text-amber-950">{paybackMonths} mo</div>
              </div>
            </div>

            <div className="mt-3 divide-y divide-slate-100 text-xs">
              {asset.bom.map((row) => (
                <div key={row.part} className="flex items-start justify-between gap-3 py-2">
                  <div>
                    <div className="font-semibold text-slate-900">{row.part}</div>
                    <div className="text-[10.5px] text-slate-500">{row.spec}</div>
                  </div>
                  <span className="font-mono font-bold text-slate-800 shrink-0">
                    ₹{row.costInr.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-[11px] text-sky-950">
              <strong className="inline-flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-sky-700" /> SPICE / Thermal Power Budget:
              </strong>{' '}
              {asset.spicePowerNote}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex justify-between text-xs font-bold text-slate-800">
              <span>Network Hardware Fleet Rollout ({clusterUnits} Clusters)</span>
              <span className="font-mono text-[#0A3B1E]">₹{networkArrCr} Cr High-Margin Software Take/Yr</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              step={5}
              value={clusterUnits}
              onChange={(e) => setClusterUnits(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-700"
            />
            <p className="mt-1 text-[11px] text-slate-600">
              PM-KUSUM / AIF subsidies + FPO Trusts fund physical assets while RICE locks telemetry, assay fees, and escrow capture (&gt;72% gross margin).
            </p>
          </div>
        </div>
      </div>

      {/* Antigravity Full-Stack Engineering Pillars */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0A3B1E] mb-3">
          <Sparkles className="h-4 w-4 text-amber-600" />
          Full-Stack Scientific, Robotics &amp; Cloud Architecture Built Into RICE
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Box,
              title: 'CAD & Robotics Sim-to-Real',
              desc: 'Build123d STEP enclosures + MuJoCo MJCF drone/chamber physics + 14 km/h wind-drift lockouts.',
            },
            {
              icon: ThermometerSnowflake,
              title: 'Bio-Chemistry & IPM Science',
              desc: '28 PlantVillage + IP102 pathology classes, ICAR soil redox/NPK stoichiometry & CIBRC MRL bans.',
            },
            {
              icon: SunMedium,
              title: 'Supabase ap-south-1 Postgres',
              desc: '7 RLS-locked tables + atomic SECURITY DEFINER RPCs syncing cold chambers, intents, twins & Khata.',
            },
            {
              icon: ShieldCheck,
              title: '43-Tool MCP & Game Theory',
              desc: '13/13 AgriBench deterministic telemetry + Stackelberg anti-glut allocation preventing price crashes.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A3B1E]">
                <card.icon className="h-3.5 w-3.5 text-emerald-700" />
                {card.title}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
