'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Compass, Layers, Pause, Play, RotateCcw } from 'lucide-react';

export type AcreLayerId = 'solar' | 'crops' | 'cold' | 'fintech';

interface PooledAcre3DProps {
  selectedLayerId: AcreLayerId;
  onSelectLayer: (id: AcreLayerId) => void;
  scaleAcres: number;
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

function proj(p: Vec3, yaw: number, pitch: number, scale: number, cx: number, cy: number): ProjPt {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const x1 = p.x * cosY - p.y * sinY;
  const y1 = p.x * sinY + p.y * cosY;
  const z1 = p.z;

  const y2 = y1 * cosP - z1 * sinP;
  const z2 = y1 * sinP + z1 * cosP;

  const camDist = 15;
  const persp = camDist / Math.max(4, camDist - y2 * 0.45);
  return {
    x: cx + x1 * scale * persp,
    y: cy - (z2 * 0.94 - y2 * 0.34) * scale * persp,
    depth: y2,
  };
}

function quad(ctx: CanvasRenderingContext2D, pts: ProjPt[], fill: string, stroke?: string, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function box3d(
  ctx: CanvasRenderingContext2D,
  c: Vec3,
  s: Vec3,
  yaw: number,
  pitch: number,
  scale: number,
  cx: number,
  cy: number,
  colors: { top: string; front: string; side: string; stroke?: string; lw?: number }
) {
  const hx = s.x / 2;
  const hy = s.y / 2;
  const hz = s.z / 2;
  const raw: Vec3[] = [
    { x: c.x - hx, y: c.y - hy, z: c.z - hz },
    { x: c.x + hx, y: c.y - hy, z: c.z - hz },
    { x: c.x + hx, y: c.y + hy, z: c.z - hz },
    { x: c.x - hx, y: c.y + hy, z: c.z - hz },
    { x: c.x - hx, y: c.y - hy, z: c.z + hz },
    { x: c.x + hx, y: c.y - hy, z: c.z + hz },
    { x: c.x + hx, y: c.y + hy, z: c.z + hz },
    { x: c.x - hx, y: c.y + hy, z: c.z + hz },
  ];
  const p = raw.map((v) => proj(v, yaw, pitch, scale, cx, cy));
  const faces = [
    { idx: [0, 1, 5, 4], fill: colors.front },
    { idx: [2, 3, 7, 6], fill: colors.front },
    { idx: [1, 2, 6, 5], fill: colors.side },
    { idx: [3, 0, 4, 7], fill: colors.side },
    { idx: [4, 5, 6, 7], fill: colors.top },
  ].map((f) => ({
    ...f,
    d: f.idx.reduce((acc, idx) => acc + p[idx].depth, 0) / 4,
  }));
  faces.sort((a, b) => a.d - b.d);
  for (const f of faces) {
    quad(
      ctx,
      f.idx.map((i) => p[i]),
      f.fill,
      colors.stroke,
      colors.lw ?? 1
    );
  }
}

function drawFlowParticle(
  ctx: CanvasRenderingContext2D,
  from: Vec3,
  to: Vec3,
  tFrac: number,
  yaw: number,
  pitch: number,
  scale: number,
  cx: number,
  cy: number,
  color: string,
  lineAlpha = 0.35
) {
  const p0 = proj(from, yaw, pitch, scale, cx, cy);
  const p1 = proj(to, yaw, pitch, scale, cx, cy);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.strokeStyle = color;
  ctx.globalAlpha = lineAlpha;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  const px = p0.x + (p1.x - p0.x) * tFrac;
  const py = p0.y + (p1.y - p0.y) * tFrac;
  ctx.beginPath();
  ctx.arc(px, py, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function PooledAcre3DCanvas({ selectedLayerId, onSelectLayer, scaleAcres }: PooledAcre3DProps) {
  const [exploded, setExploded] = useState<boolean>(true);
  const [playing, setPlaying] = useState<boolean>(true);
  const [yaw, setYaw] = useState<number>(0.62);
  const [pitch, setPitch] = useState<number>(0.46);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tickRef = useRef<number>(0);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (playing) {
        tickRef.current += 0.025;
        if (!dragRef.current.active) {
          setYaw((y) => (y + 0.0038) % (Math.PI * 2));
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const t = tickRef.current;
    const cx = w * 0.48;
    const cy = h * 0.56;
    const scale = 50;

    // Dark botanical slate gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#05150D');
    bg.addColorStop(1, '#081F15');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlight behind stack
    const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.46);
    glow.addColorStop(
      0,
      selectedLayerId === 'solar'
        ? 'rgba(251,191,36,0.16)'
        : selectedLayerId === 'cold'
        ? 'rgba(56,189,248,0.16)'
        : selectedLayerId === 'fintech'
        ? 'rgba(45,212,191,0.16)'
        : 'rgba(16,185,129,0.18)'
    );
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const spread = exploded ? 0.55 : 0;
    const zFintech = -1.05 - spread * 0.6;
    const zCrops = -0.15;
    const zSolar = 1.15 + spread * 0.55 + (selectedLayerId === 'solar' ? 0.14 : 0);

    // --- LAYER 04: SUBSURFACE FINTECH & T+0 ESCROW RAIL ---
    const fActive = selectedLayerId === 'fintech';
    box3d(
      ctx,
      { x: 0.25, y: 0, z: zFintech },
      { x: 5.1, y: 3.3, z: 0.22 },
      yaw,
      pitch,
      scale,
      cx,
      cy,
      {
        top: fActive ? '#0d9488' : '#0f766e',
        front: fActive ? '#115e59' : '#134e4a',
        side: '#042f2e',
        stroke: fActive ? '#5eead4' : 'rgba(94,234,212,0.45)',
        lw: fActive ? 2 : 1,
      }
    );

    // 4 embedded ledger rail modules along fintech bus
    const railNodes = [
      { x: -1.45, color: '#34d399' },
      { x: -0.4, color: '#38bdf8' },
      { x: 0.65, color: '#fbbf24' },
      { x: 1.7, color: '#2dd4bf' },
    ];
    for (const rn of railNodes) {
      box3d(ctx, { x: rn.x, y: 0, z: zFintech + 0.18 }, { x: 0.72, y: 1.6, z: 0.14 }, yaw, pitch, scale, cx, cy, {
        top: rn.color,
        front: '#0f172a',
        side: '#020617',
        stroke: fActive ? '#ffffff' : rn.color,
      });
    }

    // --- LAYER 02: 30-ACRE POOLED REGENERATIVE SOIL & CROPS ---
    const cActive = selectedLayerId === 'crops';
    const cropLift = cActive ? 0.1 : 0;
    box3d(
      ctx,
      { x: -0.35, y: 0, z: zCrops + cropLift },
      { x: 3.8, y: 3.1, z: 0.28 },
      yaw,
      pitch,
      scale,
      cx,
      cy,
      {
        top: cActive ? '#573722' : '#432a1a',
        front: '#2b1a10',
        side: '#1f120b',
        stroke: cActive ? '#34d399' : 'rgba(52,211,153,0.45)',
        lw: cActive ? 2 : 1,
      }
    );

    // Zero-land-alienation boundary stakes (4 glowing gold corners)
    for (const [bx, by] of [
      [-2.15, -1.45],
      [1.45, -1.45],
      [-2.15, 1.45],
      [1.45, 1.45],
    ]) {
      box3d(ctx, { x: bx, y: by, z: zCrops + cropLift + 0.26 }, { x: 0.08, y: 0.08, z: 0.34 }, yaw, pitch, scale, cx, cy, {
        top: '#fbbf24',
        front: '#d97706',
        side: '#92400e',
      });
    }

    // 5 lush crop rows + pulsing water drip lines
    for (let r = 0; r < 5; r++) {
      const ry = -1.05 + (r / 4) * 2.1;
      for (let col = 0; col < 5; col++) {
        const rx = -1.65 + (col / 4) * 2.5;
        const sway = Math.sin(t * 2 + r + col) * 0.015;
        box3d(
          ctx,
          { x: rx + sway, y: ry, z: zCrops + cropLift + 0.3 },
          { x: 0.36, y: 0.26, z: 0.34 },
          yaw,
          pitch,
          scale,
          cx,
          cy,
          {
            top: cActive ? '#34d399' : '#10b981',
            front: '#059669',
            side: '#065f46',
            stroke: 'rgba(167,243,208,0.28)',
          }
        );
      }
      // Drip pulse along row
      drawFlowParticle(
        ctx,
        { x: -1.95, y: ry, z: zCrops + cropLift + 0.16 },
        { x: 1.25, y: ry, z: zCrops + cropLift + 0.16 },
        (t * 0.55 + r * 0.19) % 1,
        yaw,
        pitch,
        scale,
        cx,
        cy,
        '#38bdf8',
        0.5
      );
    }

    // --- LAYER 03: 10 KM SOLAR MICRO-COLD + e-NWR GATE (RIGHT SIDE) ---
    const coldActive = selectedLayerId === 'cold';
    const coldLift = coldActive ? 0.12 : 0;
    const coldX = 2.25;
    box3d(
      ctx,
      { x: coldX, y: 0, z: zCrops + 0.48 + coldLift },
      { x: 1.15, y: 1.9, z: 1.05 },
      yaw,
      pitch,
      scale,
      cx,
      cy,
      {
        top: coldActive ? '#e0f2fe' : '#cbd5e1',
        front: coldActive ? '#bae6fd' : '#94a3b8',
        side: '#64748b',
        stroke: coldActive ? '#38bdf8' : 'rgba(125,211,252,0.55)',
        lw: coldActive ? 2.2 : 1,
      }
    );
    // Glowing cold-chamber status bar & interior crates
    box3d(
      ctx,
      { x: coldX - 0.58, y: 0, z: zCrops + 0.44 + coldLift },
      { x: 0.08, y: 1.2, z: 0.65 },
      yaw,
      pitch,
      scale,
      cx,
      cy,
      {
        top: '#38bdf8',
        front: '#0ea5e9',
        side: '#0284c7',
      }
    );

    // Harvest flow particles moving from crops -> Cold Hub -> Fintech WHR rail
    drawFlowParticle(
      ctx,
      { x: 1.2, y: 0, z: zCrops + 0.35 + cropLift },
      { x: coldX - 0.6, y: 0, z: zCrops + 0.45 + coldLift },
      (t * 0.6) % 1,
      yaw,
      pitch,
      scale,
      cx,
      cy,
      '#34d399',
      0.75
    );
    drawFlowParticle(
      ctx,
      { x: coldX, y: 0, z: zCrops - 0.04 + coldLift },
      { x: 1.7, y: 0, z: zFintech + 0.25 },
      (t * 0.65 + 0.35) % 1,
      yaw,
      pitch,
      scale,
      cx,
      cy,
      '#2dd4bf',
      0.75
    );

    // --- LAYER 01: ELEVATED AGRIVOLTAICS CANOPY (TOP SKY PLANE) ---
    const sActive = selectedLayerId === 'solar';
    // Vertical steel stanchions connecting field to canopy
    for (const sx of [-1.85, -0.35, 1.15]) {
      for (const sy of [-1.25, 1.25]) {
        const b0 = proj({ x: sx, y: sy, z: zCrops + 0.14 }, yaw, pitch, scale, cx, cy);
        const b1 = proj({ x: sx, y: sy, z: zSolar - 0.02 }, yaw, pitch, scale, cx, cy);
        ctx.beginPath();
        ctx.moveTo(b0.x, b0.y);
        ctx.lineTo(b1.x, b1.y);
        ctx.strokeStyle = 'rgba(203,213,225,0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      // Tilted Bifacial PV Wing
      box3d(
        ctx,
        { x: sx, y: 0, z: zSolar },
        { x: 0.78, y: 2.75, z: 0.07 },
        yaw,
        pitch,
        scale,
        cx,
        cy,
        {
          top: sActive ? '#38bdf8' : '#0284c7',
          front: '#0369a1',
          side: '#0c4a6e',
          stroke: sActive ? '#fde047' : '#7dd3fc',
          lw: sActive ? 2 : 1,
        }
      );
    }

    // Golden Solar Electricity Packet flowing from Canopy -> Cold Room
    drawFlowParticle(
      ctx,
      { x: 1.15, y: 0, z: zSolar },
      { x: coldX, y: 0, z: zCrops + 1.02 + coldLift },
      (t * 0.75) % 1,
      yaw,
      pitch,
      scale,
      cx,
      cy,
      '#fbbf24',
      0.8
    );

    // Floating Layer Labels in 3D Space with vertical collision separation
    const rawLabels: Array<{ id: AcreLayerId; text: string; pos: Vec3; color: string }> = [
      { id: 'solar', text: '01 · 10 kW Solar', pos: { x: -2.05, y: -1.45, z: zSolar + 0.35 }, color: '#fde047' },
      { id: 'crops', text: '02 · 30-Ac Title Safe', pos: { x: -2.0, y: 1.55, z: zCrops + 0.55 }, color: '#6ee7b7' },
      { id: 'cold', text: '03 · 12.5°C Cold Hub', pos: { x: coldX, y: -1.25, z: zCrops + 1.35 + coldLift }, color: '#7dd3fc' },
      { id: 'fintech', text: '04 · 70% WHR + T+0 UPI', pos: { x: 1.65, y: -1.65, z: zFintech + 0.1 }, color: '#5eead4' },
    ];
    const projected = rawLabels
      .map((lb) => {
        const pt = proj(lb.pos, yaw, pitch, scale, cx, cy);
        return { ...lb, x: Math.max(82, Math.min(w - 82, pt.x)), y: Math.max(18, Math.min(h - 18, pt.y)) };
      })
      .sort((a, b) => a.y - b.y);
    for (let i = 1; i < projected.length; i++) {
      if (projected[i].y - projected[i - 1].y < 24 && Math.abs(projected[i].x - projected[i - 1].x) < 130) {
        projected[i].y = Math.min(h - 18, projected[i - 1].y + 24);
      }
    }
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    for (const lb of projected) {
      const isSel = selectedLayerId === lb.id;
      const tw = ctx.measureText(lb.text).width + 12;
      ctx.fillStyle = isSel ? 'rgba(10,59,30,0.94)' : 'rgba(5,15,10,0.84)';
      ctx.strokeStyle = isSel ? lb.color : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = isSel ? 1.5 : 1;
      ctx.beginPath();
      ctx.roundRect(lb.x - tw / 2, lb.y - 9, tw, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lb.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lb.text, lb.x, lb.y);
    }
  }, [yaw, pitch, exploded, selectedLayerId, scaleAcres]);

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-900/20 bg-[#05150D] text-white shadow-lg">
      {/* Top 3D Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#081F15] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
          <Layers className="h-3.5 w-3.5 text-amber-300" />
          <span>Interactive 3D 4-Stack Cutaway · {scaleAcres} Acre View</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((e) => !e)}
            className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-bold transition ${
              exploded
                ? 'bg-amber-400 text-slate-950'
                : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            {exploded ? 'Exploded 4-Stack' : 'Compact Field'}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 font-mono text-[10px] text-emerald-200 hover:bg-white/10"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setYaw(0.62);
              setPitch(0.46);
            }}
            aria-label="Reset 3D acre camera"
            className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-1 font-mono text-[10px] text-slate-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Interactive 3D Canvas */}
      <canvas
        ref={canvasRef}
        width={640}
        height={355}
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
          setPitch((p) => Math.max(0.18, Math.min(1.25, p + dy * 0.01)));
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className="block w-full h-72 sm:h-80 cursor-grab active:cursor-grabbing"
      />

      {/* Interactive Layer Focus Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#061810] px-3.5 py-2 text-[10.5px] font-mono">
        <span className="inline-flex items-center gap-1 text-slate-300">
          <Compass className="h-3 w-3 text-amber-300" /> Drag canvas to orbit · Zero title transfer
        </span>
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'solar', label: '01 Solar' },
              { id: 'crops', label: '02 Crops' },
              { id: 'cold', label: '03 Cold' },
              { id: 'fintech', label: '04 Fintech' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => onSelectLayer(btn.id)}
              className={`rounded px-2 py-0.5 font-bold transition ${
                selectedLayerId === btn.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
