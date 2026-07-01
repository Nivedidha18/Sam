"use client";

import { useEffect, useState, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import { Thermometer, ArrowRight, TrendingUp, Clock, CheckCircle, Wind, FlaskConical } from "lucide-react";
import Link from "next/link";

const ease = [0.23, 1, 0.32, 1] as const;

const capabilities = [
  { icon: Wind,        title: "De-Gas Model",       desc: "Rayleigh-Plesset bubble dynamics — predicts bubble collapse radius and degas time in slurry.",   color: "#A0683A" },
  { icon: Thermometer, title: "Boiling Point",      desc: "Clausius-Clapeyron equation for Water and NMP — live boiling point at any vacuum pressure.",      color: "#0891b2" },
];

function DashboardContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [degasRuns, setDegasRuns] = useState(0);

  // Read run count from localStorage on mount (incremented by simulations page)
  useEffect(() => {
    setDegasRuns(parseInt(localStorage.getItem("ukbic_degas_runs") || "0"));
  }, []);

  useEffect(() => {
    if (searchParams.get("subscription") !== "success") return;
    const sessionId = searchParams.get("session_id");
    if (sessionId) {
      fetch("/api/subscription/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      }).finally(() => { router.replace("/simulations?activated=1"); });
    } else {
      router.replace("/simulations?activated=1");
    }
  }, [searchParams, router]);

  const firstName = session?.user?.name?.split(" ")[0] ?? "Engineer";

  return (
    <DashboardShell>
      <div className="p-8 max-w-5xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mb-8">
          <p className="text-[11px] uppercase tracking-widest mb-1.5 font-medium" style={{ color: "var(--text3)" }}>Dashboard</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={{ color: "var(--text)", letterSpacing: "-0.025em" }}>
            Welcome back, <span className="gradient-text">{firstName}</span>
          </h1>
          <p className="text-[14px] mt-1" style={{ color: "var(--text2)" }}>Battery Simulation Studio</p>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "De-Gas runs",       value: String(degasRuns), icon: FlaskConical, color: "#B87333" },
            { label: "Avg degas time",    value: "—",               icon: Clock,        color: "#A0683A" },
            { label: "Boiling Pt calcs",  value: "—",               icon: Thermometer,  color: "#0891b2" },
            { label: "Validated against", value: "V4.0",            icon: TrendingUp,   color: "#8B4A1A" },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 + i * 0.07, duration: 0.45, ease }}
              className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: `${s.color}12`, border: `1px solid ${s.color}22` }}>
                  <s.icon size={13} style={{ color: s.color }} strokeWidth={1.6} />
                </div>
                <span className="text-2xl font-bold tracking-tight" style={{ color: "var(--text)" }}>{s.value}</span>
              </div>
              <p className="text-[11px] uppercase tracking-wide" style={{ color: "var(--text3)" }}>{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Hero intro card */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.55, ease }}
          className="card p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-48 pointer-events-none"
            style={{ background: "radial-gradient(ellipse at 100% 0%, rgba(184,115,51,0.05), transparent 60%)" }} />
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 relative z-10">
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-[17px] tracking-tight mb-2" style={{ color: "var(--text)" }}>Platform Overview</h2>
              <p className="text-[13px] leading-relaxed mb-4" style={{ color: "var(--text2)" }}>
                Physics-based simulation tools for battery slurry processing. Run validated de-gas dynamics and solvent boiling point calculations directly in your browser.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 mb-5">
                {["Rayleigh-Plesset bubble dynamics", "Bubble rise & degas time prediction", "Clausius-Clapeyron boiling points", "Water & NMP at any vacuum pressure", "Validated against UKBIC V4.0 tool", "Live charts — radius & height vs time"].map((f, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.42 + i * 0.05, ease }}
                    className="flex items-center gap-2 text-[13px]" style={{ color: "var(--text2)" }}>
                    <CheckCircle size={12} style={{ color: "#B87333", flexShrink: 0 }} /> {f}
                  </motion.div>
                ))}
              </div>
              <Link href="/simulations">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-white text-[13px]"
                  style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", boxShadow: "0 2px 8px rgba(184,115,51,0.25)" }}>
                  Open simulations <ArrowRight size={13} />
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Capabilities */}
        <div>
          <p className="text-[11px] uppercase tracking-widest font-medium mb-3" style={{ color: "var(--text3)" }}>Platform Capabilities</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {capabilities.map((c, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.44 + i * 0.06, duration: 0.45, ease }}
                className="card p-4 group hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${c.color}10`, border: `1px solid ${c.color}20` }}>
                  <c.icon size={14} style={{ color: c.color }} strokeWidth={1.6} />
                </div>
                <h3 className="font-semibold text-[13px] mb-1 tracking-tight" style={{ color: "var(--text)" }}>{c.title}</h3>
                <p className="text-[12px] leading-relaxed" style={{ color: "var(--text2)" }}>{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </DashboardShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(184,115,51,0.2)", borderTopColor: "#B87333" }} />
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
