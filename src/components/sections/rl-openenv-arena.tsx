'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Cpu,
  Play,
  RotateCcw,
  StepForward,
  Sparkles,
  Download,
  Terminal,
  Trophy,
  Droplets,
  Leaf,
  TrendingUp,
  Loader2,
  FastForward,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { useRiceOs } from '@/context/rice-os-context';
import {
  resetFarmEnv,
  trainOpenEnvPolicy,
  type FarmAction,
  type FarmEnvState,
  type RewardBreakdown,
  type RlTrainingResult,
  type WeatherRegime,
} from '@/lib/openenv-farm';
import Farm3DSimulationCanvas from './farm-3d-simulation-canvas';

export default function RlOpenEnvArena({
  externalRegime,
}: {
  externalRegime?: WeatherRegime;
} = {}) {
  const { lang, activePlot } = useRiceOs();
  const isTe = lang === 'te';

  const [regime, setRegime] = useState<WeatherRegime>(externalRegime ?? 'stochastic');
  const [seed, setSeed] = useState<number>(2026);

  useEffect(() => {
    if (externalRegime && externalRegime !== regime) {
      setRegime(externalRegime);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalRegime]);
  const [episodesToTrain, setEpisodesToTrain] = useState<number>(60);

  const [envState, setEnvState] = useState<FarmEnvState>(() =>
    resetFarmEnv({
      seed: 2026,
      crop: activePlot.crop,
      acres: activePlot.acres,
      soilPh: activePlot.soilPh,
      modalPricePerQ: activePlot.modalPricePerQ,
      et0MmDay: activePlot.et0MmDay,
      regime: 'stochastic',
    })
  );
  const [lastBreakdown, setLastBreakdown] = useState<RewardBreakdown | null>(null);
  const [agentRationale, setAgentRationale] = useState<string>('');
  const [agentModel, setAgentModel] = useState<string>('');
  const [stepBusy, setStepBusy] = useState<boolean>(false);
  const [autoRunning, setAutoRunning] = useState<boolean>(false);

  const [action, setAction] = useState<FarmAction>({
    irrigation: 'drip_precision',
    nutrient: 'bio_npk',
    pestControl: 'bio_ipm',
    market: 'hold_field',
  });

  const [trainingResult, setTrainingResult] = useState<RlTrainingResult>(() =>
    trainOpenEnvPolicy({
      seed: 2026,
      crop: activePlot.crop,
      acres: activePlot.acres,
      soilPh: activePlot.soilPh,
      modalPricePerQ: activePlot.modalPricePerQ,
      et0MmDay: activePlot.et0MmDay,
      regime: 'stochastic',
      episodes: 60,
    })
  );
  const [trainingBusy, setTrainingBusy] = useState<boolean>(false);
  const [showProtocolJson, setShowProtocolJson] = useState<boolean>(false);

  const handleReset = useCallback(
    async (nextRegime = regime, nextSeed = seed) => {
      setAutoRunning(false);
      setStepBusy(true);
      setAgentRationale('');
      setLastBreakdown(null);
      try {
        const res = await fetch('/api/openenv/farm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            op: 'reset',
            seed: nextSeed,
            crop: activePlot.crop,
            acres: activePlot.acres,
            soilPh: activePlot.soilPh,
            modalPricePerQ: activePlot.modalPricePerQ,
            et0MmDay: activePlot.et0MmDay,
            regime: nextRegime,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.state) setEnvState(data.state);
        }
      } finally {
        setStepBusy(false);
      }
    },
    [activePlot.acres, activePlot.crop, activePlot.et0MmDay, activePlot.modalPricePerQ, activePlot.soilPh, regime, seed]
  );

  // Sync reset & retrain cleanly when user switches global plot, crop, acres, price, regime, or seed
  useEffect(() => {
    void handleReset(regime, seed);
    setTrainingResult(
      trainOpenEnvPolicy({
        seed,
        crop: activePlot.crop,
        acres: activePlot.acres,
        soilPh: activePlot.soilPh,
        modalPricePerQ: activePlot.modalPricePerQ,
        et0MmDay: activePlot.et0MmDay,
        regime,
        episodes: episodesToTrain,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePlot.hubId, activePlot.crop, activePlot.acres, activePlot.modalPricePerQ, regime, seed]);

  const handleManualStep = async () => {
    if (envState.terminated || stepBusy) return;
    setStepBusy(true);
    try {
      const res = await fetch('/api/openenv/farm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op: 'step', state: envState, action }),
      });
      if (res.ok) {
        const data = await res.json();
        setEnvState(data.state);
        setLastBreakdown(data.rewardBreakdown);
        setAgentRationale('Manual operator step executed via OpenEnv step().');
        setAgentModel('Human Operator');
      }
    } finally {
      setStepBusy(false);
    }
  };

  const handleAiStep = useCallback(async () => {
    if (envState.terminated || stepBusy) return;
    setStepBusy(true);
    try {
      const res = await fetch('/api/openenv/farm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op: 'ai_step', state: envState, lang }),
      });
      if (res.ok) {
        const data = await res.json();
        setEnvState(data.state);
        setLastBreakdown(data.rewardBreakdown);
        if (data.chosenAction) setAction(data.chosenAction);
        setAgentRationale(data.rationale || '');
        setAgentModel(data.modelUsed || 'Groq OpenEnv Agent');
      }
    } finally {
      setStepBusy(false);
    }
  }, [envState, lang, stepBusy]);

  // Auto-play remaining season steps with AI / Policy loop
  useEffect(() => {
    if (!autoRunning || envState.terminated || stepBusy) {
      if (envState.terminated) setAutoRunning(false);
      return;
    }
    const t = setTimeout(() => {
      void handleAiStep();
    }, 350);
    return () => clearTimeout(t);
  }, [autoRunning, envState.terminated, stepBusy, handleAiStep]);

  const handleRunTraining = async () => {
    setTrainingBusy(true);
    try {
      const res = await fetch('/api/openenv/farm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          op: 'train',
          episodes: episodesToTrain,
          seed,
          crop: activePlot.crop,
          acres: activePlot.acres,
          soilPh: activePlot.soilPh,
          modalPricePerQ: activePlot.modalPricePerQ,
          et0MmDay: activePlot.et0MmDay,
          regime,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTrainingResult(data);
      }
    } finally {
      setTrainingBusy(false);
    }
  };

  const downloadPythonClient = () => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://rice24.vercel.app';
    const script = `"""
RICE Farmland Digital Twin — OpenEnv-Compatible Python Client
Works with PyTorch, Hugging Face TRL (GRPO/PPO), or standalone RL rollouts.
"""
import requests

class RiceOpenEnvClient:
    def __init__(self, base_url: str = "${baseUrl}/api/openenv/farm"):
        self.base_url = base_url
        self.state = None

    def reset(self, crop="${activePlot.crop}", acres=${activePlot.acres}, soil_ph=${activePlot.soilPh}, modal_price=${activePlot.modalPricePerQ}, regime="${regime}", seed=${seed}):
        r = requests.post(self.base_url, json={
            "op": "reset", "crop": crop, "acres": acres,
            "soilPh": soil_ph, "modalPricePerQ": modal_price, "regime": regime, "seed": seed
        }, timeout=15)
        r.raise_for_status()
        data = r.json()
        self.state = data["state"]
        return data["observation"]

    def step(self, action: dict):
        r = requests.post(self.base_url, json={
            "op": "step", "state": self.state, "action": action
        }, timeout=15)
        r.raise_for_status()
        data = r.json()
        self.state = data["state"]
        return data["observation"], data["reward"], data["terminated"], data["truncated"], data["rewardBreakdown"]

if __name__ == "__main__":
    env = RiceOpenEnvClient()
    obs = env.reset()
    total_r = 0.0
    while True:
        action = {
            "irrigation": "drip_precision" if obs["soilMoisturePct"] < 34 else "none",
            "nutrient": "bio_npk" if obs["nitrogenKgHa"] < 45 and obs["step"] < 8 else "none",
            "pestControl": "bio_ipm" if obs["pestPressureIdx"] > 24 else "none",
            "market": "harvest_cold_store_whr" if obs["step"] >= 9 else "hold_field",
        }
        obs, reward, terminated, truncated, breakdown = env.step(action)
        total_r += reward
        print(f"Step {obs['step']} ({obs['phenophase']}): R={reward:.2f} NDVI={obs['canopyNdvi']} Spot=₹{obs['spotMandiPricePerQ']}/q")
        if terminated or truncated:
            break
    print("Final Season Total Reward:", round(total_r, 2))
`;
    const blob = new Blob([script], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'openenv_rice_client.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  const obs = envState.observation;
  const currentNetProfit = envState.cumulativeRevenueInr - envState.cumulativeSpentInr;

  const arenaComparison = [
    {
      name: 'Traditional Flood + Spot',
      reward: trainingResult.baselineRollout.cumulativeReward,
      netProfit:
        trainingResult.baselineRollout.cumulativeRevenueInr - trainingResult.baselineRollout.cumulativeSpentInr,
      waterKl: trainingResult.baselineRollout.cumulativeWaterKl,
      spoilage: trainingResult.baselineRollout.spoilagePct,
      carbon: trainingResult.baselineRollout.carbonTco2,
    },
    {
      name: 'RICE Rule Heuristic',
      reward: trainingResult.heuristicRollout.cumulativeReward,
      netProfit:
        trainingResult.heuristicRollout.cumulativeRevenueInr - trainingResult.heuristicRollout.cumulativeSpentInr,
      waterKl: trainingResult.heuristicRollout.cumulativeWaterKl,
      spoilage: trainingResult.heuristicRollout.spoilagePct,
      carbon: trainingResult.heuristicRollout.carbonTco2,
    },
    {
      name: 'RL Q-Policy (OpenEnv)',
      reward: trainingResult.learnedBestRollout.cumulativeReward,
      netProfit:
        trainingResult.learnedBestRollout.cumulativeRevenueInr - trainingResult.learnedBestRollout.cumulativeSpentInr,
      waterKl: trainingResult.learnedBestRollout.cumulativeWaterKl,
      spoilage: trainingResult.learnedBestRollout.spoilagePct,
      carbon: trainingResult.learnedBestRollout.carbonTco2,
    },
  ];

  const profitLiftOverBaseline = arenaComparison[2].netProfit - arenaComparison[0].netProfit;

  return (
    <div className="mt-10 space-y-6 rounded-2xl border border-slate-800 bg-[#06120D] p-5 text-white shadow-xl sm:p-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300">
            <Cpu className="h-3.5 w-3.5" />
            <span>OpenEnv RL Sandbox · rice-farmland-openenv-v1</span>
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {isTe
              ? 'రీఇన్‌ఫోర్స్‌మెంట్ లెర్నింగ్ (OpenEnv RL) డిజిటల్ ట్విన్ అరేనా'
              : 'RL-Trained Farmland Digital Twin & OpenEnv Policy Arena'}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
            {isTe
              ? '12 దశల పంట కాలాన్ని OpenEnv reset/step API పై రన్ చేసి, RL పాలసీ మరియు Groq LLM ఏజెంట్ ద్వారా గరిష్ట లాభాన్ని పరీక్షించండి.'
              : 'Train a multi-season Q-Learning policy inside a stateful 12-tick OpenEnv MDP, or pit your manual decisions head-to-head against our Groq LLM Tool-Agent across live monsoon & mandi shocks.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowProtocolJson((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-2 font-mono text-[11px] font-medium text-slate-200 hover:bg-white/20"
          >
            <Terminal className="h-3.5 w-3.5 text-sky-300" />
            <span>{showProtocolJson ? 'Hide OpenEnv Spec' : 'Inspect OpenEnv JSON'}</span>
          </button>
          <button
            type="button"
            onClick={downloadPythonClient}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-mono text-[11px] font-semibold text-slate-950 hover:bg-amber-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Python OpenEnv Client</span>
          </button>
        </div>
      </div>

      {/* Expandable Live OpenEnv Spec / Observation JSON */}
      {showProtocolJson && (
        <div className="grid gap-4 rounded-xl border border-emerald-500/30 bg-black/50 p-4 font-mono text-[11px] lg:grid-cols-2">
          <div className="min-w-0">
            <div className="mb-1.5 text-emerald-300">LIVE OBSERVATION TENSOR (`env.state.observation`)</div>
            <pre className="max-h-48 w-full max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded bg-slate-950 p-3 text-slate-200">
              {JSON.stringify(obs, null, 2)}
            </pre>
          </div>
          <div className="min-w-0">
            <div className="mb-1.5 text-sky-300">LAST STEP ACTION &amp; SHAPLEY REWARD (`env.step(action)`)</div>
            <pre className="max-h-48 w-full max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded bg-slate-950 p-3 text-slate-200">
              {JSON.stringify({ action, rewardBreakdown: lastBreakdown, cumulativeReward: envState.cumulativeReward }, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Environment Controls Bar */}
      <div className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Weather / Price Shock Regime
          </label>
          <select
            value={regime}
            onChange={(e) => {
              const nextR = e.target.value as WeatherRegime;
              setRegime(nextR);
            }}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-900 px-2.5 py-2 text-xs font-semibold text-white focus:border-emerald-400 focus:outline-none"
          >
            <option value="stochastic">Stochastic Monsoon + Mandi</option>
            <option value="drought">El Niño Drought (-75% Rain)</option>
            <option value="blight_wave">Humid Blight Wave (&gt;85% RH)</option>
            <option value="mandi_crash">Harvest Mandi Glut (-33% Price)</option>
          </select>
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Episode PRNG Seed
          </label>
          <input
            type="number"
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value) || 2026)}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-1.5 font-mono text-xs text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <span>RL Training Seasons</span>
            <span className="text-emerald-300">{episodesToTrain} ep</span>
          </div>
          <input
            type="range"
            min={15}
            max={80}
            step={5}
            value={episodesToTrain}
            onChange={(e) => setEpisodesToTrain(Number(e.target.value))}
            className="mt-3 w-full accent-emerald-400"
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => void handleReset(regime, seed)}
            disabled={stepBusy}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>env.reset()</span>
          </button>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => void handleRunTraining()}
            disabled={trainingBusy}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {trainingBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>Train RL ({episodesToTrain} Seasons)</span>
          </button>
        </div>
      </div>

      {/* SECTION A: RL TRAINING CURVE + 3-POLICY ARENA SCORECARD */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                Multi-Episode Q-Learning Convergence ({trainingResult.episodesTrained} Seasons)
              </div>
              <h3 className="text-sm font-semibold text-white">
                Cumulative Reward Trajectory (ε-greedy → Learned Optimal Policy)
              </h3>
            </div>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
              RL Lift vs Baseline: {profitLiftOverBaseline >= 0 ? `+₹${profitLiftOverBaseline.toLocaleString('en-IN')}` : `-₹${Math.abs(profitLiftOverBaseline).toLocaleString('en-IN')}`}
            </span>
          </div>

          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingResult.curve} margin={{ top: 5, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="episode" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="reward"
                  name="Episode Reward"
                  stroke="#38BDF8"
                  strokeWidth={1.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="movingAvgReward"
                  name="5-Ep Moving Avg"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Benchmark Scorecard */}
        <div className="min-w-0 flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                Held-Out Evaluation Seed Comparison
              </span>
              <Trophy className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-3 space-y-2">
              {arenaComparison.map((row, idx) => (
                <div
                  key={row.name}
                  className={`rounded-lg border p-3 text-xs ${
                    idx === 2
                      ? 'border-emerald-400/50 bg-emerald-500/15'
                      : 'border-white/10 bg-black/25'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{row.name}</span>
                    <span className="font-mono text-emerald-300 tabular-nums">
                      ₹{row.netProfit.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 font-mono text-[10px] text-slate-300 tabular-nums">
                    <span>R: {row.reward}</span>
                    <span>Water: {row.waterKl} kL</span>
                    <span>Spoil: {row.spoilage}%</span>
                    <span>Carbon: {row.carbon} tCO₂e</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={arenaComparison} layout="vertical" margin={{ top: 0, right: 15, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={125} tick={{ fontSize: 10, fill: '#cbd5e1' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#020617', border: 'none', fontSize: '11px' }}
                />
                <Bar dataKey="netProfit" name="Net Profit (₹)" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* SECTION B: INTERACTIVE OPENENV STEPPER (HUMAN VS GROQ LLM TOOL-AGENT) */}
      <div className="grid gap-5 rounded-xl border border-white/10 bg-black/30 p-4 lg:grid-cols-12">
        {/* Left: Live Telemetry State + Action Console */}
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Interactive Episode · Step {obs.step}/12 · Day {obs.day} ({obs.phenophase})
              </span>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {obs.crop} ({obs.acres} ac) · Shock: <span className="text-amber-300">{obs.weatherShock}</span>
              </div>
            </div>
            <span
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${
                currentNetProfit >= 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-200'
              }`}
            >
              Net: ₹{currentNetProfit.toLocaleString('en-IN')} | R={envState.cumulativeReward}
            </span>
          </div>

          {/* Observation Tensor Gauges */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
              <div className="text-[10px] text-slate-400">Soil H₂O</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-sky-300 tabular-nums">
                {obs.soilMoisturePct}%
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
              <div className="text-[10px] text-slate-400">Nitrogen</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                {obs.nitrogenKgHa}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
              <div className="text-[10px] text-slate-400">Pest Idx</div>
              <div
                className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                  obs.pestPressureIdx > 48 ? 'text-rose-400' : 'text-amber-200'
                }`}
              >
                {obs.pestPressureIdx}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
              <div className="text-[10px] text-slate-400">NDVI</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                {obs.canopyNdvi}
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
              <div className="text-[10px] text-slate-400">Cold Q</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-sky-200 tabular-nums">
                {obs.storedColdQuintals} q
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-2 text-center">
              <div className="text-[10px] text-slate-400">Spot ₹/Q</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-amber-300 tabular-nums">
                ₹{obs.spotMandiPricePerQ}
              </div>
            </div>
          </div>

          {/* Compact Live 3D RL Episode Environment View */}
          <Farm3DSimulationCanvas
            compact
            title={`Live 3D RL Observation State · Step ${obs.step}/12`}
            subtitle={`Phenophase: ${obs.phenophase} · Action: ${action.irrigation} + ${action.pestControl}`}
            crop={obs.crop}
            acres={obs.acres}
            irrigationMode={action.irrigation === 'drip_precision' ? 'solar-drip' : action.irrigation === 'flood' ? 'borewell' : 'rainfed'}
            soilMoisturePct={obs.soilMoisturePct}
            ndvi={obs.canopyNdvi}
            pestIdx={obs.pestPressureIdx}
            tempC={obs.weatherShock.toLowerCase().includes('drought') ? 39 : 28}
            rainMm={obs.weatherShock.toLowerCase().includes('blight') || obs.weatherShock.toLowerCase().includes('storm') ? 38 : 6}
            windKmh={obs.weatherShock.toLowerCase().includes('blight') || obs.weatherShock.toLowerCase().includes('storm') ? 22 : 9}
            coldFillPct={Math.min(100, Math.round((obs.storedColdQuintals / Math.max(1, obs.acres * 22)) * 100))}
            spraySafe={!obs.weatherShock.toLowerCase().includes('blight') && !obs.weatherShock.toLowerCase().includes('storm')}
            droneActive={action.pestControl !== 'none'}
            netProfitInr={currentNetProfit}
          />

          {/* 4-Head Discrete Action Space Controls */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
            <div>
              <label className="block font-mono text-[10px] text-slate-400">Irrigation</label>
              <select
                value={action.irrigation}
                onChange={(e) => setAction((a) => ({ ...a, irrigation: e.target.value as any }))}
                className="mt-1 w-full rounded border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
              >
                <option value="drip_precision">drip_precision</option>
                <option value="none">none (save/rain)</option>
                <option value="flood">flood (high water)</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-slate-400">Nutrient</label>
              <select
                value={action.nutrient}
                onChange={(e) => setAction((a) => ({ ...a, nutrient: e.target.value as any }))}
                className="mt-1 w-full rounded border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
              >
                <option value="bio_npk">bio_npk (+carbon)</option>
                <option value="none">none</option>
                <option value="synthetic_urea">synthetic_urea</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-slate-400">Pest Control</label>
              <select
                value={action.pestControl}
                onChange={(e) => setAction((a) => ({ ...a, pestControl: e.target.value as any }))}
                className="mt-1 w-full rounded border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
              >
                <option value="bio_ipm">bio_ipm (zero MRL)</option>
                <option value="none">none</option>
                <option value="targeted_spray">targeted_spray</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-slate-400">Market / Cold-Store</label>
              <select
                value={action.market}
                onChange={(e) => setAction((a) => ({ ...a, market: e.target.value as any }))}
                className="mt-1 w-full rounded border border-white/15 bg-slate-900 px-2 py-1.5 text-[11px] text-white"
              >
                <option value="hold_field">hold_field</option>
                <option value="harvest_cold_store_whr">cold_store_whr (Step 9+)</option>
                <option value="export_qr_direct">export_qr_direct (+24%)</option>
                <option value="harvest_sell_spot">sell_spot (APMC)</option>
              </select>
            </div>
          </div>

          {/* Stepper Execution Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleManualStep()}
              disabled={envState.terminated || stepBusy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-slate-200 disabled:opacity-50"
            >
              <StepForward className="h-3.5 w-3.5" />
              <span>Manual env.step()</span>
            </button>

            <button
              type="button"
              onClick={() => void handleAiStep()}
              disabled={envState.terminated || stepBusy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
            >
              {stepBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              <span>Groq LLM Agent Step</span>
            </button>

            <button
              type="button"
              onClick={() => setAutoRunning((p) => !p)}
              disabled={envState.terminated}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                autoRunning
                  ? 'border-amber-400 bg-amber-400 text-slate-950'
                  : 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
              }`}
            >
              {autoRunning ? <Play className="h-3.5 w-3.5 stroke-[1.5]" /> : <FastForward className="h-3.5 w-3.5 stroke-[1.5]" />}
              <span>{autoRunning ? 'Pause Auto-Season' : 'Auto-Run Full AI Season'}</span>
            </button>

            {envState.terminated && (
              <button
                type="button"
                onClick={() => void handleReset(regime, seed)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Season Settled · Replay</span>
              </button>
            )}
          </div>

          {agentRationale && (
            <div className="rounded-lg border border-sky-400/30 bg-sky-950/40 p-3 text-xs text-sky-100">
              <div className="font-mono text-[10px] font-semibold uppercase text-sky-300">
                Policy Decision · {agentModel}
              </div>
              <p className="mt-1 leading-relaxed">{agentRationale}</p>
            </div>
          )}
        </div>

        {/* Right: Step-by-Step Trajectory Log + Shapley Reward */}
        <div className="min-w-0 flex flex-col justify-between space-y-3 lg:col-span-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              OpenEnv Trajectory Log ({envState.history.length} steps)
            </span>
            <div className="flex items-center gap-3 font-mono text-[10px] text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3 w-3 text-sky-400" />
                {envState.cumulativeWaterKl} kL
              </span>
              <span className="inline-flex items-center gap-1">
                <Leaf className="h-3 w-3 text-emerald-400" />
                {envState.carbonTco2} tCO₂e
              </span>
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-amber-400" />
                Spoil {envState.spoilagePct}%
              </span>
            </div>
          </div>

          <div className="h-60 space-y-1.5 overflow-y-auto rounded-lg border border-white/10 bg-slate-950/80 p-3 font-mono text-[11px]">
            {envState.history.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                Press <strong>Manual env.step()</strong>, <strong>Groq LLM Agent Step</strong>, or{' '}
                <strong>Auto-Run Full AI Season</strong> to simulate step-by-step RL decisions.
              </div>
            ) : (
              [...envState.history].reverse().map((h) => (
                <div
                  key={h.step}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-white/5 bg-white/[0.03] px-2.5 py-1.5"
                >
                  <div>
                    <span className="text-emerald-300">t={h.step} (D{h.day})</span>{' '}
                    <span className="text-slate-200">{h.note}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] tabular-nums">
                    <span className={h.reward >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      r={h.reward >= 0 ? `+${h.reward}` : h.reward}
                    </span>
                    <span className="text-amber-300">₹{h.netProfitInr.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {lastBreakdown && (
            <div className="grid grid-cols-5 gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] p-2 text-center font-mono text-[10px] tabular-nums">
              <div>
                <div className="text-slate-400">ΔMargin</div>
                <div className="font-semibold text-emerald-300">{lastBreakdown.netProfitDeltaTerm}</div>
              </div>
              <div>
                <div className="text-slate-400">Water</div>
                <div className="font-semibold text-sky-300">{lastBreakdown.waterEfficiencyTerm}</div>
              </div>
              <div>
                <div className="text-slate-400">Bio-IPM</div>
                <div className="font-semibold text-emerald-200">{lastBreakdown.bioEcoTerm}</div>
              </div>
              <div>
                <div className="text-slate-400">SpoilPen</div>
                <div className="font-semibold text-rose-300">{lastBreakdown.spoilagePenaltyTerm}</div>
              </div>
              <div>
                <div className="text-slate-400">Carbon</div>
                <div className="font-semibold text-amber-300">+{lastBreakdown.carbonBonusTerm}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
