"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { useSession } from "next-auth/react";
import { Lock, Crown, Play, Thermometer, BarChart3, Wind, Loader2, Save, CheckCircle } from "lucide-react";

const ease = [0.23, 1, 0.32, 1] as const;

/* ─────────────────── PHYSICS (module scope — no TDZ) ─────────────────── */
const G_PHYS = 9.81; // renamed to avoid any shadowing

function runPhysicsSimulation(inputs: {
  rho_slurry: number; Rinit: number; Pdegas: number;
  gamma: number; mu: number; VesselUsed: number; MixLiters: number;
}) {
  const { rho_slurry, Rinit, Pdegas, gamma, mu, VesselUsed, MixLiters } = inputs;
  let VD = VesselUsed === 50 ? 0.45 : VesselUsed === 100 ? 0.5 : 0.648;
  const t0 = performance.now();
  const vol_m3 = MixLiters * 0.001;
  const area = Math.PI * Math.pow(VD / 2, 2);
  let h = vol_m3 / area;
  const Vinit = (4 / 3) * Math.PI * Math.pow(Rinit, 3);
  let Pgravity = rho_slurry * G_PHYS * h;
  let Pinit = 101325 + Pgravity;
  let Pfar = Pdegas + Pgravity;
  const nu = mu / rho_slurry;
  let R = Rinit, R_dot = 0, V = Vinit, P = Pinit, t = 0, time_step = 0.0001;
  const N = 50000;
  let final_radius = R, total_time = 0;
  const trajectory: { t: number; R: number; h: number; P: number }[] = [];

  // Pass current P_ref/V_ref each step — matches Python's B=[..., V, P, ...] rebuilt each iteration
  function deriv(R_c: number, R_dot_c: number, Pfar_c: number, P_ref: number, V_ref: number): [number, number] {
    if (R_c <= 1e-9) return [0, 0];
    const dRdt = R_dot_c;
    const num = Pfar_c * R_c - (P_ref * V_ref) / ((4 / 3) * Math.PI * Math.pow(R_c, 2));
    const dd = -(1 / Math.pow(R_c, 2)) * (
      1.5 * R_c * Math.pow(R_dot_c, 2) +
      4 * nu * R_dot_c +
      (2 * gamma) / rho_slurry +
      num / rho_slurry
    );
    return [dRdt, dd];
  }

  function step(R_c: number, R_dot_c: number, dt: number, Pfar_c: number, P_ref: number, V_ref: number): [number, number] {
    const k1 = deriv(R_c, R_dot_c, Pfar_c, P_ref, V_ref);
    const k2 = deriv(R_c + 0.5 * dt * k1[0], R_dot_c + 0.5 * dt * k1[1], Pfar_c, P_ref, V_ref);
    const k3 = deriv(R_c + 0.5 * dt * k2[0], R_dot_c + 0.5 * dt * k2[1], Pfar_c, P_ref, V_ref);
    const k4 = deriv(R_c + dt * k3[0], R_dot_c + dt * k3[1], Pfar_c, P_ref, V_ref);
    const nR  = R_c  + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    const nRd = R_dot_c + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    return nR < 1e-9 ? [1e-9, 0] : [nR, nRd];
  }

  for (let i = 0; i < N; i++) {
    t += time_step;
    if (i < 100) {
      time_step = 0.0001;
      const r = step(R, R_dot, time_step, Pfar, P, V); // use current P, V as reference state
      R = r[0]; R_dot = r[1];
    } else {
      time_step = 0.5;
      const C = P * V; // isothermal gas constant from current state, not initial
      let Re = R;
      for (let k = 0; k < 20; k++) {
        const Pg = Pfar + (2 * gamma) / Re;
        const Ve = C / Pg;
        Re = Math.pow(Ve / ((4 / 3) * Math.PI), 1 / 3);
      }
      R = Re; R_dot = 0;
    }
    const Vn = (4 / 3) * Math.PI * Math.pow(R, 3);
    const Pn = (P * V) / Vn;
    const rho_air = Pn / (287 * 293.15);
    const v = ((2 / 9) * G_PHYS * Math.pow(R, 2) * (rho_air - rho_slurry)) / mu;
    h += v * time_step;
    Pgravity = rho_slurry * G_PHYS * h;
    Pfar = Pdegas + Pgravity;
    total_time = i * time_step; // mirrors Python: savesol[i+1] = [i * time_step, …]
    final_radius = R;
    if (h <= 0) break;
    V = Vn; P = Pn;
    if (i % 20 === 0) trajectory.push({ t: total_time, R: R * 1e6, h: h * 100, P: Pn });
  }

  return {
    final_radius,
    total_time_sec: total_time,
    total_time_min: total_time / 60,
    calc_time: (performance.now() - t0) / 1000,
    trajectory,
  };
}

type PhysicsResult = ReturnType<typeof runPhysicsSimulation>;

/* ─────────────────── Report persistence ─────────────────── */
export interface SavedReport {
  id: string;
  title: string;
  type: "degas" | "boiling";
  date: string;
  params: Record<string, string | number>;
  result: Record<string, string>;
}
function saveReport(report: SavedReport) {
  const existing: SavedReport[] = JSON.parse(localStorage.getItem("ukbic_reports") || "[]");
  existing.unshift(report);
  localStorage.setItem("ukbic_reports", JSON.stringify(existing.slice(0, 50)));
}

/* ─────────────────── Mini-Chart with axis labels ─────────────────── */
function fmtY(v: number): string {
  const a = Math.abs(v);
  if (a >= 10000) return `${(v / 1000).toFixed(0)}k`;
  if (a >= 1000)  return `${(v / 1000).toFixed(1)}k`;
  if (a >= 100)   return `${v.toFixed(0)}`;
  if (a >= 10)    return `${v.toFixed(1)}`;
  return `${v.toFixed(2)}`;
}
function fmtT(s: number): string {
  if (s === 0) return "0";
  if (s < 60)  return `${s.toFixed(0)}s`;
  return `${(s / 60).toFixed(1)}m`;
}

function MiniChart({
  pts: rawPts, color, unit = "", bg = "var(--bg2)",
}: {
  pts: { t: number; v: number }[];
  color: string;
  unit?: string;
  bg?: string;
}) {
  if (!rawPts.length) return null;

  const W = 300, H = 120;
  const PL = 42, PR = 8, PT = 8, PB = 20;
  const plotW = W - PL - PR;
  const plotH = H - PT - PB;

  const maxT = rawPts[rawPts.length - 1].t || 1;
  const minV = Math.min(...rawPts.map(d => d.v));
  const maxV = Math.max(...rawPts.map(d => d.v));
  const rangeV = maxV - minV || 1;
  const midV = minV + rangeV / 2;

  const toX = (t: number) => PL + (t / maxT) * plotW;
  const toY = (v: number) => PT + plotH - ((v - minV) / rangeV) * plotH;

  const pts = rawPts.map(d => ({ x: toX(d.t), y: toY(d.v) }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${path} L${toX(maxT).toFixed(1)},${toY(minV).toFixed(1)} L${toX(0).toFixed(1)},${toY(minV).toFixed(1)} Z`;

  const yTicks = [minV, midV, maxV];
  const xTicks = [0, maxT / 2, maxT];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ borderRadius: 8, background: bg }}>
      {/* Y gridlines */}
      {yTicks.map((v, i) => (
        <line key={i}
          x1={PL} y1={toY(v).toFixed(1)} x2={PL + plotW} y2={toY(v).toFixed(1)}
          stroke="rgba(0,0,0,0.06)" strokeWidth="1"
          strokeDasharray={i === 0 ? "0" : "3 2"} />
      ))}

      {/* Area + line */}
      <path d={areaPath} fill={`${color}14`} />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Axis lines */}
      <line x1={PL} y1={PT} x2={PL} y2={PT + plotH} stroke="rgba(0,0,0,0.1)" strokeWidth="1" />
      <line x1={PL} y1={PT + plotH} x2={PL + plotW} y2={PT + plotH} stroke="rgba(0,0,0,0.1)" strokeWidth="1" />

      {/* Y tick labels */}
      {yTicks.map((v, i) => (
        <text key={i}
          x={PL - 4} y={(toY(v) + 3.5).toFixed(1)}
          textAnchor="end" fontSize="8" fill="rgba(0,0,0,0.38)" fontFamily="ui-monospace,monospace">
          {fmtY(v)}{unit}
        </text>
      ))}

      {/* X tick labels */}
      {xTicks.map((t, i) => (
        <text key={i}
          x={toX(t).toFixed(1)} y={H - 4}
          textAnchor={i === 0 ? "start" : i === 2 ? "end" : "middle"}
          fontSize="8" fill="rgba(0,0,0,0.38)" fontFamily="ui-monospace,monospace">
          {fmtT(t)}
        </text>
      ))}

      {/* Dots */}
      {[pts[0], pts[Math.floor(pts.length / 2)], pts[pts.length - 1]].filter(Boolean).map((p, i) => (
        <circle key={i} cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="2.5" fill={color} />
      ))}
    </svg>
  );
}

/* ─────────────────── Clausius-Clapeyron boiling points ─────────────────── */
const R_GAS = 8.314; // J/(K·mol)
function boilingPt(P2: number, P1: number, T1_C: number, dH: number): number {
  const T1_K = T1_C + 273.15;
  const inv_T2 = 1 / T1_K + (R_GAS / dH) * Math.log(P2 / P1);
  return 1 / inv_T2 - 273.15;
}

/* ─────────────────── De-Gas Panel ─────────────────── */
const DEGAS_DEFAULTS = {
  rho_slurry: 1800, Rinit_mm: 5, Pdegas: 3000,
  gamma: 0.07, mu: 1.0, VesselUsed: 100, MixLiters: 60,
};

function DegasPanel() {
  const [params, setParams] = useState(DEGAS_DEFAULTS);
  const [result, setResult] = useState<PhysicsResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(() => {
    setRunning(true);
    setTimeout(() => {
      try {
        const r = runPhysicsSimulation({
          ...params,
          Rinit: params.Rinit_mm * 0.001,
        });
        setResult(r);
        const prev = parseInt(localStorage.getItem("ukbic_degas_runs") || "0");
        localStorage.setItem("ukbic_degas_runs", String(prev + 1));
        const reportPayload = {
          type: "degas",
          title: `De-Gas — ${params.Rinit_mm} mm bubble @ ${params.Pdegas} Pa`,
          params: {
            "Slurry density (kg/m³)": params.rho_slurry,
            "Initial radius (mm)": params.Rinit_mm,
            "Degas pressure (Pa)": params.Pdegas,
            "Surface tension (N/m)": params.gamma,
            "Viscosity (Pa·s)": params.mu,
            "Vessel (L)": params.VesselUsed,
            "Mix volume (L)": params.MixLiters,
          },
          result: {
            "Final radius (µm)": (r.final_radius * 1e6).toFixed(1),
            "Degas time (min)": r.total_time_min.toFixed(1),
            "Calc time (s)": r.calc_time.toFixed(3),
          },
        };
        saveReport({
          id: `degas-${Date.now()}`,
          date: new Date().toISOString().split("T")[0],
          ...reportPayload,
        });
        fetch("/api/simulations/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reportPayload),
        }).catch(() => { /* best-effort */ });
      } finally {
        setRunning(false);
      }
    }, 20);
  }, [params]);

  function set(key: keyof typeof DEGAS_DEFAULTS, val: number) {
    setParams(p => ({ ...p, [key]: val }));
  }

  const inputCls = "w-full px-3 py-1.5 text-[13px] input-base";

  return (
    <div className="card p-6 max-w-3xl mx-auto">

      {/* Header row */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-[15px] flex items-center gap-2" style={{ color: "var(--text)" }}>
          <Wind size={15} style={{ color: "#A0683A" }} /> De-Gas Model
          <span className="text-[11px] font-normal px-2 py-0.5 rounded-full ml-1"
            style={{ background: "rgba(160,104,58,0.09)", color: "#A0683A", border: "1px solid rgba(160,104,58,0.18)" }}>
            Rayleigh-Plesset
          </span>
        </h3>
        <motion.button
          whileHover={{ scale: running ? 1 : 1.02 }} whileTap={{ scale: running ? 1 : 0.97 }}
          onClick={run} disabled={running}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-white text-[13px]"
          style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", opacity: running ? 0.7 : 1, boxShadow: "0 2px 8px rgba(184,115,51,0.28)" }}>
          {running ? <><Loader2 size={13} className="animate-spin" /> Solving…</> : <><Play size={13} /> Run Simulation</>}
        </motion.button>
      </div>

      {/* ── Parameters (2-col grid) ── */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-3 text-[13px] mb-5">

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Slurry Density <span style={{ color: "var(--text3)" }}>kg/m³</span>
          </label>
          <input type="number" value={params.rho_slurry} onChange={e => set("rho_slurry", +e.target.value)}
            className={inputCls} min={800} max={3000} step={10} />
        </div>

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Initial Bubble Radius <span style={{ color: "var(--text3)" }}>mm</span>
          </label>
          <input type="number" value={params.Rinit_mm} onChange={e => set("Rinit_mm", +e.target.value)}
            className={inputCls} min={0.1} max={50} step={0.5} />
        </div>

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Degas Pressure <span style={{ color: "var(--text3)" }}>Pa</span>
          </label>
          <input type="number" value={params.Pdegas} onChange={e => set("Pdegas", +e.target.value)}
            className={inputCls} min={100} max={101325} step={100} />
        </div>

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Surface Tension γ <span style={{ color: "var(--text3)" }}>N/m</span>
          </label>
          <input type="number" value={params.gamma} onChange={e => set("gamma", +e.target.value)}
            className={inputCls} min={0.01} max={0.5} step={0.005} />
        </div>

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Dynamic Viscosity μ <span style={{ color: "var(--text3)" }}>Pa·s</span>
          </label>
          <input type="number" value={params.mu} onChange={e => set("mu", +e.target.value)}
            className={inputCls} min={0.01} max={100} step={0.1} />
        </div>

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Vessel Size <span style={{ color: "var(--text3)" }}>L</span>
          </label>
          <select value={params.VesselUsed} onChange={e => set("VesselUsed", +e.target.value)}
            className={inputCls} style={{ cursor: "pointer" }}>
            <option value={50}>50 L</option>
            <option value={100}>100 L</option>
            <option value={250}>250 L</option>
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium" style={{ color: "var(--text2)" }}>
            Mix Volume <span style={{ color: "var(--text3)" }}>L</span>
          </label>
          <input type="number" value={params.MixLiters} onChange={e => set("MixLiters", +e.target.value)}
            className={inputCls} min={1} max={250} step={1} />
        </div>

      </div>

      {/* ── Stat grid — always visible ── */}
      <div className="pt-4" style={{ borderTop: "1px solid var(--border)" }}>
        <p className="text-[10px] uppercase tracking-widest font-semibold mb-3" style={{ color: "var(--text3)" }}>Simulation Results</p>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { label: "Initial Radius",  value: `${params.Rinit_mm} mm`,                                             color: "#A0683A", out: false },
            { label: "Final Radius",    value: result ? `${(result.final_radius * 1e6).toFixed(1)} µm` : "—",       color: "#B87333", out: true  },
            { label: "Slurry Density",  value: `${params.rho_slurry} kg/m³`,                                        color: "#A0683A", out: false },
            { label: "Degas Time",      value: result ? `${result.total_time_min.toFixed(1)} min` : "—",            color: "#C8832A", out: true  },
            { label: "Degas Pressure",  value: `${params.Pdegas} Pa`,                                               color: "#A0683A", out: false },
            { label: "Calc Time",       value: result ? `${result.calc_time.toFixed(3)} s` : "—",                   color: "#8B4A1A", out: true  },
          ].map((s, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3, ease }}
              className="rounded-xl p-3"
              style={{
                background: s.out ? `${s.color}08` : "var(--surface)",
                border: `1px solid ${s.out ? `${s.color}22` : "var(--border)"}`,
              }}>
              <p className="text-[10px] uppercase tracking-wider mb-1 font-medium" style={{ color: "var(--text3)" }}>{s.label}</p>
              <p className="text-[13px] font-bold tracking-tight" style={{ color: s.value === "—" ? "var(--text3)" : s.color }}>
                {s.value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Charts after run */}
        {result && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3" style={{ borderTop: "1px solid var(--border)" }}>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[11px] uppercase tracking-wide font-medium" style={{ color: "var(--text3)" }}>Radius vs Time</p>
                <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "rgba(184,115,51,0.1)", color: "#B87333" }}>R (µm)</span>
              </div>
              <MiniChart pts={result.trajectory.map(d => ({ t: d.t, v: d.R }))} color="#B87333" unit="µm" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[11px] uppercase tracking-wide font-medium" style={{ color: "var(--text3)" }}>Height in Slurry vs Time</p>
                <span className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: "rgba(8,145,178,0.1)", color: "#0891b2" }}>h (cm)</span>
              </div>
              <MiniChart pts={result.trajectory.map(d => ({ t: d.t, v: d.h }))} color="#0891b2" unit="cm" />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

/* ─────────────────── Boiling Point Panel ─────────────────── */
const SOLVENTS = [
  { id: "water", label: "Water (H₂O)", T1: 100,    dH: 40650, color: "#0891b2",
    note: "Ref: 100 °C @ 101 325 Pa — ΔH from water vaporisation table" },
  { id: "nmp",   label: "NMP",          T1: 121.85, dH: 49500, color: "#059669",
    note: "Ref: 121.85 °C @ 101 325 Pa — Clausius-Clapeyron (Chemistry LibreTexts)" },
];

function BoilingPointPanel() {
  const [pressure, setPressure] = useState(3000);
  const [saved, setSaved] = useState(false);
  const inputCls = "w-full px-3 py-1.5 text-[13px] input-base";

  function handleSave() {
    saveReport({
      id: `boiling-${Date.now()}`,
      title: `Boiling Point — ${pressure.toLocaleString()} Pa`,
      type: "boiling",
      date: new Date().toISOString().split("T")[0],
      params: {
        "Pressure (Pa)": pressure,
        "Pressure (kPa)": +(pressure / 1000).toFixed(3),
        "Pressure (mmHg)": +(pressure / 133.322).toFixed(1),
      },
      result: {
        "Water boiling point (°C)": boilingPt(pressure, 101325, 100, 40650).toFixed(2),
        "NMP boiling point (°C)": boilingPt(pressure, 101325, 121.85, 49500).toFixed(2),
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const bps = SOLVENTS.map(s => ({
    ...s,
    bp: boilingPt(pressure, 101325, s.T1, s.dH),
  }));

  return (
    <div className="card p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-semibold text-[15px] flex items-center gap-2 mb-1" style={{ color: "var(--text)" }}>
            <Thermometer size={15} style={{ color: "#0891b2" }} /> Boiling Point Calculator
            <span className="text-[11px] font-normal px-2 py-0.5 rounded-full ml-1"
              style={{ background: "rgba(8,145,178,0.09)", color: "#0891b2", border: "1px solid rgba(8,145,178,0.18)" }}>
              Clausius-Clapeyron
            </span>
          </h3>
          <p className="text-[12px]" style={{ color: "var(--text3)" }}>
            ln(P₂ / P₁) = −ΔH / R × (1/T₂ − 1/T₁) — reference data from UKBIC Excel
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-[13px] flex-shrink-0"
          style={{
            background: saved ? "rgba(16,185,129,0.1)" : "var(--surface)",
            border: `1px solid ${saved ? "rgba(16,185,129,0.3)" : "var(--border)"}`,
            color: saved ? "#10b981" : "var(--text2)",
          }}>
          {saved ? <><CheckCircle size={13} /> Saved!</> : <><Save size={13} /> Save Report</>}
        </motion.button>
      </div>

      {/* Pressure input */}
      <div className="mb-6">
        <label className="block mb-1.5 text-[13px] font-medium" style={{ color: "var(--text2)" }}>
          Degas Pressure <span style={{ color: "var(--text3)" }}>Pa</span>
        </label>
        <div className="flex gap-3 items-center">
          <input type="number" value={pressure} onChange={e => setPressure(Math.max(1, +e.target.value))}
            className={inputCls} min={100} max={101325} step={100} style={{ maxWidth: 200 }} />
          <span className="text-[12px]" style={{ color: "var(--text3)" }}>
            ({(pressure / 133.322).toFixed(1)} mmHg · {(pressure / 1000).toFixed(3)} kPa)
          </span>
        </div>
        {/* quick-select presets */}
        <div className="flex gap-2 mt-2 flex-wrap">
          {[{ label: "Atmospheric", v: 101325 }, { label: "5 000 Pa", v: 5000 }, { label: "3 000 Pa", v: 3000 }, { label: "1 000 Pa", v: 1000 }, { label: "500 Pa", v: 500 }].map(p => (
            <button key={p.v} onClick={() => setPressure(p.v)}
              className="text-[11px] px-2.5 py-1 rounded-lg transition-all"
              style={{
                background: pressure === p.v ? "rgba(8,145,178,0.1)" : "var(--surface)",
                border: `1px solid ${pressure === p.v ? "rgba(8,145,178,0.3)" : "var(--border)"}`,
                color: pressure === p.v ? "#0891b2" : "var(--text2)",
              }}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {bps.map(s => (
          <motion.div key={s.id}
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}
            className="rounded-xl p-5"
            style={{ background: `${s.color}06`, border: `1px solid ${s.color}22` }}>
            <p className="text-[12px] font-semibold mb-3" style={{ color: s.color }}>{s.label}</p>
            <p className="text-[38px] font-bold tracking-tight leading-none mb-1" style={{ color: s.color }}>
              {s.bp.toFixed(2)}
              <span className="text-[16px] font-normal ml-1.5" style={{ color: `${s.color}99` }}>°C</span>
            </p>
            <p className="text-[12px] mb-3" style={{ color: "var(--text3)" }}>
              {(s.bp + 273.15).toFixed(2)} K
            </p>
            <div className="pt-3" style={{ borderTop: `1px solid ${s.color}18` }}>
              <p className="text-[10px]" style={{ color: "var(--text3)" }}>
                ΔH = {s.dH.toLocaleString()} J/mol · T₁ = {s.T1} °C
              </p>
              <p className="text-[10px] mt-0.5" style={{ color: "var(--text3)" }}>{s.note}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Reference table */}
      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
        <div className="px-4 py-2.5" style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
          <p className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--text3)" }}>
            Boiling Point vs Pressure
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th className="text-left px-4 py-2 font-medium" style={{ color: "var(--text3)" }}>Pressure (Pa)</th>
                <th className="text-right px-4 py-2 font-medium" style={{ color: "#0891b2" }}>Water (°C)</th>
                <th className="text-right px-4 py-2 font-medium" style={{ color: "#059669" }}>NMP (°C)</th>
              </tr>
            </thead>
            <tbody>
              {[101325, 50000, 20000, 10000, 5000, 3000, 2000, 1000, 500].map((p, i) => (
                <tr key={p}
                  style={{
                    background: p === pressure ? "rgba(8,145,178,0.05)" : i % 2 === 0 ? "transparent" : "var(--surface)",
                    borderBottom: "1px solid var(--border)",
                    fontWeight: p === pressure ? 600 : 400,
                  }}>
                  <td className="px-4 py-2" style={{ color: p === pressure ? "#0891b2" : "var(--text2)" }}>
                    {p.toLocaleString()}
                    {p === pressure && <span className="ml-2 text-[10px]" style={{ color: "#0891b2" }}>← current</span>}
                  </td>
                  <td className="px-4 py-2 text-right" style={{ color: "#0891b2" }}>
                    {boilingPt(p, 101325, 100, 40650).toFixed(1)}
                  </td>
                  <td className="px-4 py-2 text-right" style={{ color: "#059669" }}>
                    {boilingPt(p, 101325, 121.85, 49500).toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────── Sim types ─────────────────── */
const simTypes = [
  { id: "degas",   icon: Wind,        label: "De-Gas Model",   desc: "Rayleigh-Plesset bubble dynamics", color: "#A0683A" },
  { id: "boiling", icon: Thermometer, label: "Boiling Point",  desc: "Clausius-Clapeyron equation",      color: "#0891b2" },
];

/* ─────────────────── Main content ─────────────────── */
function SimulationsContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [subActive, setSubActive] = useState(false);
  const [justActivated, setJustActivated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState("degas");

  useEffect(() => {
    if (searchParams.get("activated") === "1") setJustActivated(true);
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/subscription/status")
      .then((r) => r.json())
      .then((d) => { setSubActive(d.active); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <DashboardShell>
        <div className="p-8 flex items-center justify-center min-h-96">
          <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(184,115,51,0.2)", borderTopColor: "#B87333" }} />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="p-8 max-w-6xl mx-auto">

        {/* Premium activated banner */}
        <AnimatePresence>
          {justActivated && subActive && (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
              className="mb-5 flex items-center gap-3 p-4 rounded-xl"
              style={{ background: "rgba(184,115,51,0.06)", border: "1px solid rgba(184,115,51,0.18)" }}>
              <Crown size={16} style={{ color: "#B87333" }} />
              <div>
                <p className="font-semibold text-[14px]" style={{ color: "#B87333" }}>Premium Activated</p>
                <p className="text-[13px]" style={{ color: "var(--text2)" }}>All simulations are now unlocked.</p>
              </div>
              <button onClick={() => setJustActivated(false)} className="ml-auto text-[13px]" style={{ color: "var(--text3)" }}>✕</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-widest font-medium mb-1" style={{ color: "var(--text3)" }}>Simulations</p>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text)", letterSpacing: "-0.025em" }}>Run a simulation</h1>
            <p className="text-[14px] mt-0.5" style={{ color: "var(--text2)" }}>Select a model and configure parameters</p>
          </div>
        </motion.div>

        {/* Lock overlay */}
        <div className="relative">
          <AnimatePresence>
            {!subActive && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl cursor-pointer"
                style={{ background: "rgba(255,255,255,0.88)", backdropFilter: "blur(12px)", border: "1px solid rgba(184,115,51,0.2)" }}
                onClick={() => router.push("/subscription")}>
                <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "rgba(184,115,51,0.08)", border: "1px solid rgba(184,115,51,0.2)" }}>
                  <Lock size={26} style={{ color: "#B87333" }} />
                </motion.div>
                <h3 className="font-bold text-xl mb-2" style={{ color: "var(--text)" }}>Premium Feature</h3>
                <p className="text-center text-[14px] max-w-xs mb-5" style={{ color: "var(--text2)" }}>
                  Unlock all simulation models with a premium subscription.
                </p>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-[13px] text-white"
                  style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", boxShadow: "0 4px 14px rgba(184,115,51,0.3)" }}>
                  <Crown size={14} /> Unlock for £4.99/month
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div animate={{ filter: subActive ? "blur(0px)" : "blur(3px)", opacity: subActive ? 1 : 0.45 }} transition={{ duration: 0.4 }}>

            {/* Sim type tabs */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {simTypes.map((t) => (
                <motion.button key={t.id} whileHover={{ y: -1 }} onClick={() => setSelectedType(t.id)}
                  className="p-3.5 rounded-xl text-left transition-all"
                  style={{
                    background: selectedType === t.id ? `${t.color}08` : "var(--bg)",
                    border: selectedType === t.id ? `1px solid ${t.color}30` : "1px solid var(--border)",
                    boxShadow: selectedType === t.id ? `0 0 0 3px ${t.color}10` : "0 1px 3px rgba(0,0,0,0.05)",
                  }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-2.5"
                    style={{ background: `${t.color}10`, border: `1px solid ${t.color}20` }}>
                    <t.icon size={14} style={{ color: t.color }} strokeWidth={1.7} />
                  </div>
                  <p className="text-[13px] font-semibold tracking-tight" style={{ color: selectedType === t.id ? t.color : "var(--text)" }}>{t.label}</p>
                  <p className="text-[11px] mt-0.5" style={{ color: "var(--text3)" }}>{t.desc}</p>
                </motion.button>
              ))}
            </div>

            {/* Panels */}
            {selectedType === "degas" ? (
              <motion.div key="degas" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <DegasPanel />
              </motion.div>
            ) : (
              <motion.div key="boiling" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <BoilingPointPanel />
              </motion.div>
            )}
          </motion.div>
        </div>

      </div>
    </DashboardShell>
  );
}

export default function SimulationsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg2)" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(184,115,51,0.2)", borderTopColor: "#B87333" }} />
      </div>
    }>
      <SimulationsContent />
    </Suspense>
  );
}
