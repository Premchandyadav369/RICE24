'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box, Compass, Eye, Pause, Play, RotateCcw } from 'lucide-react';

export interface Farm3DSimulationProps {
  title: string;
  subtitle?: string;
  crop: string;
  acres: number;
  irrigationMode?: 'rainfed' | 'borewell' | 'solar-drip' | 'agrivoltaics';
  soilMoisturePct: number;
  ndvi: number;
  pestIdx: number;
  tempC: number;
  rainMm: number;
  windKmh: number;
  coldFillPct: number;
  spraySafe: boolean;
  droneActive: boolean;
  netProfitInr: number;
  compact?: boolean;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjPt {
  x: number;
  y: number;
  depth: number;
}

function projectPoint(
  p: Vec3,
  yaw: number,
  pitch: number,
  scale: number,
  cx: number,
  cy: number
): ProjPt {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const x1 = p.x * cosY - p.y * sinY;
  const y1 = p.x * sinY + p.y * cosY;
  const z1 = p.z;

  const y2 = y1 * cosP - z1 * sinP;
  const z2 = y1 * sinP + z1 * cosP;

  // Mild perspective foreshortening for crisp 3D depth
  const camDist = 14;
  const persp = camDist / Math.max(4, camDist - y2 * 0.45);
  return {
    x: cx + x1 * scale * persp,
    y: cy - (z2 * 0.92 - y2 * 0.36) * scale * persp,
    depth: y2,
  };
}

function drawQuad(
  ctx: CanvasRenderingContext2D,
  pts: ProjPt[],
  fill: string,
  stroke?: string,
  lineWidth = 1
) {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawBox3D(
  ctx: CanvasRenderingContext2D,
  c: Vec3,
  size: Vec3,
  yaw: number,
  pitch: number,
  scale: number,
  cx: number,
  cy: number,
  colors: { top: string; front: string; side: string; stroke?: string }
) {
  const hx = size.x / 2;
  const hy = size.y / 2;
  const hz = size.z / 2;

  const corners: Vec3[] = [
    { x: c.x - hx, y: c.y - hy, z: c.z - hz }, // 0: btm-front-left
    { x: c.x + hx, y: c.y - hy, z: c.z - hz }, // 1: btm-front-right
    { x: c.x + hx, y: c.y + hy, z: c.z - hz }, // 2: btm-back-right
    { x: c.x - hx, y: c.y + hy, z: c.z - hz }, // 3: btm-back-left
    { x: c.x - hx, y: c.y - hy, z: c.z + hz }, // 4: top-front-left
    { x: c.x + hx, y: c.y - hy, z: c.z + hz }, // 5: top-front-right
    { x: c.x + hx, y: c.y + hy, z: c.z + hz }, // 6: top-back-right
    { x: c.x - hx, y: c.y + hy, z: c.z + hz }, // 7: top-back-left
  ];

  const pr = corners.map((pt) => projectPoint(pt, yaw, pitch, scale, cx, cy));
  const faces = [
    { idx: [0, 1, 5, 4], color: colors.front },
    { idx: [2, 3, 7, 6], color: colors.front },
    { idx: [1, 2, 6, 5], color: colors.side },
    { idx: [3, 0, 4, 7], color: colors.side },
    { idx: [4, 5, 6, 7], color: colors.top },
  ].map((f) => ({
    ...f,
    avgDepth: f.idx.reduce((s, i) => s + pr[i].depth, 0) / 4,
  }));

  faces.sort((a, b) => a.avgDepth - b.avgDepth);
  for (const f of faces) {
    drawQuad(
      ctx,
      f.idx.map((i) => pr[i]),
      f.color,
      colors.stroke,
      1
    );
  }
}

export default function Farm3DSimulationCanvas(props: Farm3DSimulationProps) {
  const {
    title,
    subtitle,
    crop,
    acres,
    irrigationMode = 'solar-drip',
    soilMoisturePct,
    ndvi,
    pestIdx,
    tempC,
    rainMm,
    windKmh,
    coldFillPct,
    spraySafe,
    droneActive,
    netProfitInr,
    compact = false,
  } = props;

  const [autoOrbit, setAutoOrbit] = useState(true);
  const [yaw, setYaw] = useState(0.58);
  const [pitch, setPitch] = useState(0.52);
  const [zoom, setZoom] = useState(1.0);
  const [viewMode, setViewMode] = useState<'iso' | 'top' | 'low'>('iso');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tickRef = useRef(0);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  const applyViewPreset = (mode: 'iso' | 'top' | 'low') => {
    setViewMode(mode);
    if (mode === 'iso') {
      setYaw(0.58);
      setPitch(0.52);
      setAutoOrbit(true);
    } else if (mode === 'top') {
      setYaw(0.02);
      setPitch(1.32);
      setAutoOrbit(false);
    } else {
      setYaw(0.88);
      setPitch(0.24);
      setAutoOrbit(false);
    }
  };

  useEffect(() => {
    let raf = 0;
    const step = () => {
      tickRef.current += 0.032;
      if (autoOrbit && !dragRef.current.active) {
        setYaw((y) => (y + 0.0042) % (Math.PI * 2));
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoOrbit]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const t = tickRef.current;
    const baseScale = (compact ? 42 : 52) * zoom;
    const cx = w * 0.5;
    const cy = h * 0.56;

    // 1. Sky / atmospheric backdrop based on weather shock
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (rainMm >= 20) {
      grad.addColorStop(0, '#091522');
      grad.addColorStop(1, '#071410');
    } else if (tempC >= 36) {
      grad.addColorStop(0, '#271408');
      grad.addColorStop(1, '#0D1711');
    } else {
      grad.addColorStop(0, '#071A12');
      grad.addColorStop(1, '#050C08');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle 3D blueprint radial glow
    const rad = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.48);
    rad.addColorStop(0, tempC >= 36 ? 'rgba(245,158,11,0.14)' : 'rgba(16,185,129,0.14)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // 2. Terrain Soil Slab (color reacts to Soil Moisture %)
    const plotScale = Math.min(1.22, Math.max(0.84, 0.8 + acres * 0.04));
    const plotW = 5.4 * plotScale;
    const plotD = 4.2 * plotScale;
    const moistFactor = Math.min(1, Math.max(0, soilMoisturePct / 60));
    const soilTop =
      moistFactor < 0.3
        ? '#5b3a24'
        : moistFactor > 0.72
        ? '#233627'
        : '#3b2e21';

    drawBox3D(ctx, { x: 0, y: 0, z: -0.18 }, { x: plotW, y: plotD, z: 0.34 }, yaw, pitch, baseScale, cx, cy, {
      top: soilTop,
      front: '#271b13',
      side: '#1f150f',
      stroke: 'rgba(223,159,38,0.45)',
    });

    // Plot boundary corner stakes
    for (const [sx, sy] of [
      [-plotW / 2 + 0.1, -plotD / 2 + 0.1],
      [plotW / 2 - 0.1, -plotD / 2 + 0.1],
      [-plotW / 2 + 0.1, plotD / 2 - 0.1],
      [plotW / 2 - 0.1, plotD / 2 - 0.1],
    ]) {
      drawBox3D(ctx, { x: sx, y: sy, z: 0.12 }, { x: 0.08, y: 0.08, z: 0.28 }, yaw, pitch, baseScale, cx, cy, {
        top: '#fbbf24',
        front: '#b45309',
        side: '#92400e',
      });
    }

    // 3. Raised Crop Beds (6 rows with live NDVI canopy height + pest alert tint + drip emitter pulses)
    const numRows = 6;
    const rowLen = plotW * 0.7;
    const canopyH = 0.22 + Math.max(0.15, Math.min(0.95, ndvi)) * 0.42;
    const highPest = pestIdx >= 55;
    const canopyTopColor =
      highPest
        ? '#d97706'
        : ndvi >= 0.7
        ? '#10b981'
        : ndvi >= 0.5
        ? '#22c55e'
        : '#a16207';
    const canopyFrontColor = highPest ? '#92400e' : ndvi >= 0.6 ? '#047857' : '#713f12';
    const canopySideColor = highPest ? '#78350f' : ndvi >= 0.6 ? '#065f46' : '#422006';

    for (let r = 0; r < numRows; r++) {
      const ry = -plotD * 0.34 + (r / (numRows - 1)) * (plotD * 0.68);
      const rx = -0.35;

      // Raised soil ridge
      drawBox3D(ctx, { x: rx, y: ry, z: 0.05 }, { x: rowLen, y: 0.28, z: 0.1 }, yaw, pitch, baseScale, cx, cy, {
        top: '#4a3525',
        front: '#322217',
        side: '#261a11',
      });

      // Living crop clusters along the ridge
      const clusters = 5;
      for (let cIdx = 0; cIdx < clusters; cIdx++) {
        const xPos = rx - rowLen * 0.4 + (cIdx / (clusters - 1)) * (rowLen * 0.8);
        const sway = Math.sin(t * 2 + cIdx + r) * (windKmh > 15 ? 0.035 : 0.012);
        drawBox3D(
          ctx,
          { x: xPos + sway, y: ry, z: 0.1 + canopyH * 0.45 },
          { x: 0.34, y: 0.24, z: canopyH },
          yaw,
          pitch,
          baseScale,
          cx,
          cy,
          {
            top: canopyTopColor,
            front: canopyFrontColor,
            side: canopySideColor,
            stroke: highPest ? 'rgba(251,191,36,0.55)' : 'rgba(167,243,208,0.22)',
          }
        );
      }

      // Animated water drip pulses along row if solar-drip, agrivoltaics, or borewell
      if (irrigationMode === 'solar-drip' || irrigationMode === 'agrivoltaics' || irrigationMode === 'borewell') {
        const lineStart = projectPoint({ x: rx - rowLen * 0.48, y: ry, z: 0.11 }, yaw, pitch, baseScale, cx, cy);
        const lineEnd = projectPoint({ x: rx + rowLen * 0.48, y: ry, z: 0.11 }, yaw, pitch, baseScale, cx, cy);
        ctx.beginPath();
        ctx.moveTo(lineStart.x, lineStart.y);
        ctx.lineTo(lineEnd.x, lineEnd.y);
        ctx.strokeStyle = irrigationMode === 'borewell' ? 'rgba(56,189,248,0.55)' : 'rgba(34,211,238,0.75)';
        ctx.lineWidth = irrigationMode === 'borewell' ? 2.2 : 1.5;
        ctx.stroke();

        // Moving water bead pulse
        const frac = (t * 0.55 + r * 0.17) % 1;
        const bead = projectPoint(
          { x: rx - rowLen * 0.48 + frac * rowLen * 0.96, y: ry, z: 0.12 },
          yaw,
          pitch,
          baseScale,
          cx,
          cy
        );
        ctx.beginPath();
        ctx.arc(bead.x, bead.y, 2.7, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
      }
    }

    // 4. Corner Solar Micro-Cold Hub (RICE-COLD-10KW) filling up based on coldFillPct
    const coldX = plotW * 0.34;
    const coldY = -plotD * 0.25;
    drawBox3D(ctx, { x: coldX, y: coldY, z: 0.42 }, { x: 1.05, y: 0.8, z: 0.84 }, yaw, pitch, baseScale, cx, cy, {
      top: '#e2e8f0',
      front: '#cbd5e1',
      side: '#94a3b8',
      stroke: coldFillPct > 45 ? '#38bdf8' : '#475569',
    });
    // Rooftop PV Panel on cold hub
    drawBox3D(ctx, { x: coldX, y: coldY, z: 0.9 }, { x: 1.12, y: 0.86, z: 0.06 }, yaw, pitch, baseScale, cx, cy, {
      top: '#0284c7',
      front: '#0369a1',
      side: '#075985',
      stroke: '#7dd3fc',
    });
    // Glowing thermal buffer fill strip on front of cold room
    const fillH = Math.max(0.08, (coldFillPct / 100) * 0.62);
    drawBox3D(
      ctx,
      { x: coldX - 0.54, y: coldY, z: 0.06 + fillH / 2 },
      { x: 0.06, y: 0.56, z: fillH },
      yaw,
      pitch,
      baseScale,
      cx,
      cy,
      {
        top: '#38bdf8',
        front: '#0ea5e9',
        side: '#0284c7',
      }
    );

    // 5. Elevated Agrivoltaics Overhead Solar Canopy when irrigationMode === 'agrivoltaics'
    if (irrigationMode === 'agrivoltaics') {
      const canopyZ = 1.48;
      for (const px of [-1.8, -0.35, 1.1]) {
        for (const py of [-plotD * 0.36, plotD * 0.36]) {
          drawBox3D(ctx, { x: px, y: py, z: canopyZ / 2 }, { x: 0.07, y: 0.07, z: canopyZ }, yaw, pitch, baseScale, cx, cy, {
            top: '#94a3b8',
            front: '#64748b',
            side: '#475569',
          });
        }
        // Overhead tilted PV array wing
        drawBox3D(
          ctx,
          { x: px, y: 0, z: canopyZ + 0.05 },
          { x: 0.72, y: plotD * 0.78, z: 0.05 },
          yaw,
          pitch,
          baseScale,
          cx,
          cy,
          {
            top: 'rgba(14,165,233,0.72)',
            front: '#0369a1',
            side: '#075985',
            stroke: '#bae6fd',
          }
        );
      }
    }

    // 6. 3D Autonomous RICE-10L Spray Drone + Spray Cone (or Wind-Locked on Pad)
    const droneFlightX = droneActive && spraySafe ? Math.sin(t * 1.1) * (rowLen * 0.38) - 0.35 : coldX;
    const droneFlightY = droneActive && spraySafe ? Math.cos(t * 0.75) * (plotD * 0.3) : coldY + 0.95;
    const droneFlightZ = droneActive && spraySafe ? (irrigationMode === 'agrivoltaics' ? 2.15 : 1.55) + Math.sin(t * 4) * 0.05 : 0.14;

    // Drone central hull + 10L tank
    drawBox3D(
      ctx,
      { x: droneFlightX, y: droneFlightY, z: droneFlightZ },
      { x: 0.34, y: 0.26, z: 0.12 },
      yaw,
      pitch,
      baseScale,
      cx,
      cy,
      {
        top: spraySafe ? '#fbbf24' : '#f43f5e',
        front: '#1e293b',
        side: '#0f172a',
      }
    );

    // 4 spinning rotor booms
    for (const [ox, oy] of [
      [-0.28, -0.24],
      [0.28, -0.24],
      [-0.28, 0.24],
      [0.28, 0.24],
    ]) {
      const arm0 = projectPoint({ x: droneFlightX, y: droneFlightY, z: droneFlightZ + 0.04 }, yaw, pitch, baseScale, cx, cy);
      const arm1 = projectPoint({ x: droneFlightX + ox, y: droneFlightY + oy, z: droneFlightZ + 0.07 }, yaw, pitch, baseScale, cx, cy);
      ctx.beginPath();
      ctx.moveTo(arm0.x, arm0.y);
      ctx.lineTo(arm1.x, arm1.y);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(
        arm1.x,
        arm1.y,
        droneActive && spraySafe ? 8 + Math.sin(t * 16) * 1.5 : 6,
        3.5,
        0,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = droneActive && spraySafe ? 'rgba(56,189,248,0.85)' : 'rgba(248,113,113,0.75)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Bio-spray mist cone when active & wind <= 14 km/h
    if (droneActive && spraySafe) {
      const tip = projectPoint({ x: droneFlightX, y: droneFlightY, z: droneFlightZ - 0.06 }, yaw, pitch, baseScale, cx, cy);
      const groundL = projectPoint({ x: droneFlightX - 0.36, y: droneFlightY - 0.22, z: 0.25 }, yaw, pitch, baseScale, cx, cy);
      const groundR = projectPoint({ x: droneFlightX + 0.36, y: droneFlightY + 0.22, z: 0.25 }, yaw, pitch, baseScale, cx, cy);
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y);
      ctx.lineTo(groundL.x, groundL.y);
      ctx.lineTo(groundR.x, groundR.y);
      ctx.closePath();
      ctx.fillStyle = 'rgba(56,189,248,0.22)';
      ctx.fill();
    }

    // 7. Animated Rain Streaks during Cyclone/Rain
    if (rainMm >= 20) {
      ctx.strokeStyle = 'rgba(125,211,252,0.42)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 36; i++) {
        const rx = ((i * 73 + t * 180) % (w + 60)) - 30;
        const ry = ((i * 41 + t * 340) % (h + 40)) - 20;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 18);
        ctx.stroke();
      }
    }
  }, [
    yaw,
    pitch,
    zoom,
    acres,
    irrigationMode,
    soilMoisturePct,
    ndvi,
    pestIdx,
    tempC,
    rainMm,
    windKmh,
    coldFillPct,
    spraySafe,
    droneActive,
    compact,
  ]);

  return (
    <div className="overflow-hidden rounded-xl border border-emerald-500/30 bg-[#06110B] text-white">
      {/* Top 3D Viewport Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#091A11] px-3.5 py-2.5">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            <Box className="h-3.5 w-3.5 text-amber-300" />
            <span>{title}</span>
          </div>
          {subtitle && <div className="mt-0.5 text-[11px] text-slate-300">{subtitle}</div>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'iso', label: '3D Iso' },
              { id: 'top', label: 'Drone Top' },
              { id: 'low', label: 'Canopy Cut' },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => applyViewPreset(v.id)}
              className={`rounded px-2 py-1 font-mono text-[10px] transition ${
                viewMode === v.id
                  ? 'bg-emerald-600 text-white'
                  : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {v.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoOrbit((s) => !s)}
            className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-1 font-mono text-[10px] text-emerald-200 hover:bg-white/10"
          >
            {autoOrbit ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {autoOrbit ? 'Pause' : 'Orbit'}
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              applyViewPreset('iso');
            }}
            className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-1 font-mono text-[10px] text-slate-300 hover:bg-white/10"
            aria-label="Reset 3D camera"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Live 3D Canvas + Corner Telemetry HUD */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={compact ? 560 : 820}
          height={compact ? 255 : 320}
          onPointerDown={(e) => {
            dragRef.current = { active: true, x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.x;
            const dy = e.clientY - dragRef.current.y;
            dragRef.current.x = e.clientX;
            dragRef.current.y = e.clientY;
            setYaw((y) => y + dx * 0.01);
            setPitch((p) => Math.max(0.15, Math.min(1.42, p + dy * 0.01)));
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
          className={`w-full ${compact ? 'h-56' : 'h-64 sm:h-72'} cursor-grab active:cursor-grabbing block`}
        />

        {/* Top-Left Live Simulation Pill */}
        <div className="pointer-events-none absolute top-2.5 left-3 flex flex-wrap gap-1.5 font-mono text-[10px]">
          <span className="rounded bg-black/65 px-2 py-0.5 text-emerald-300 border border-emerald-500/30">
            {crop} · {acres} ac
          </span>
          <span className="rounded bg-black/65 px-2 py-0.5 text-sky-300 border border-sky-500/30">
            H₂O {soilMoisturePct}% · NDVI {ndvi}
          </span>
          <span
            className={`rounded bg-black/65 px-2 py-0.5 border ${
              spraySafe
                ? 'text-emerald-200 border-emerald-500/30'
                : 'text-amber-300 border-amber-500/40'
            }`}
          >
            {spraySafe ? (droneActive ? 'RICE-10L Spraying' : 'Drone Standby') : `Drone Wind/Rain Lock (${windKmh} km/h)`}
          </span>
        </div>

        {/* Bottom HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#08150E] px-3.5 py-2 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-3 text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Compass className="h-3 w-3 text-amber-300" /> Drag to rotate 3D
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3 w-3 text-sky-300" /> Zoom:
              <input
                type="range"
                min={0.75}
                max={1.4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="3D simulation zoom"
                className="w-16 accent-emerald-400"
              />
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sky-300">Cold Fill: {Math.round(coldFillPct)}%</span>
            <span className="font-bold text-amber-300">
              Net: ₹{Math.round(netProfitInr).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
