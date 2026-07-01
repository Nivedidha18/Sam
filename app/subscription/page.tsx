"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import { Crown, Check, Shield, Zap, Loader2, Calendar, AlertCircle } from "lucide-react";

const ease = [0.23, 1, 0.32, 1] as const;

interface SubStatus {
  active: boolean;
  status: string;
  currentPeriodEnd?: string;
}

export default function SubscriptionPage() {
  const [sub, setSub] = useState<SubStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState("");
  const canceled = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("canceled") === "true";

  useEffect(() => {
    fetch("/api/subscription/status")
      .then((r) => r.json())
      .then((d) => { setSub(d); setLoading(false); });
  }, []);

  async function handleSubscribe() {
    setCheckoutLoading(true);
    setError("");
    try {
      const res = await fetch("/api/subscription/create-checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else setError(data.error ?? "Failed to create checkout session");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
    <DashboardShell>
      <div className="p-8 max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mb-8">
          <p className="text-[11px] uppercase tracking-widest mb-1.5 font-medium" style={{ color: "var(--text3)" }}>Subscription</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={{ color: "var(--text)", letterSpacing: "-0.025em" }}>
            Simulation Access
          </h1>
          <p className="text-[14px] mt-1" style={{ color: "var(--text2)" }}>Manage your plan and billing</p>
        </motion.div>

        {canceled && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-center gap-3 p-4 rounded-xl"
            style={{ background: "rgba(184,115,51,0.06)", border: "1px solid rgba(184,115,51,0.2)" }}>
            <AlertCircle size={16} style={{ color: "#B87333" }} />
            <p className="text-[13px]" style={{ color: "var(--text2)" }}>Checkout was cancelled. Your plan has not changed.</p>
          </motion.div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(184,115,51,0.2)", borderTopColor: "#B87333" }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Current plan */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1, ease }}
              className="card p-6"
              style={{ border: sub?.active ? "1px solid rgba(184,115,51,0.3)" : undefined }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: sub?.active ? "rgba(184,115,51,0.1)" : "var(--surface)", border: sub?.active ? "1px solid rgba(184,115,51,0.2)" : "1px solid var(--border)" }}>
                  {sub?.active
                    ? <Crown size={18} style={{ color: "#B87333" }} />
                    : <Zap size={18} style={{ color: "var(--text3)" }} />}
                </div>
                <div>
                  <p className="font-bold text-[15px]" style={{ color: "var(--text)" }}>{sub?.active ? "Premium Plan" : "Free Plan"}</p>
                  <p className="text-[12px]" style={{ color: "var(--text3)" }}>
                    {sub?.active ? "Active subscription" : "Limited access"}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {(sub?.active
                  ? ["Unlimited Simulations", "Battery Analysis", "Export Reports", "Premium Rendering", "Priority Support"]
                  : ["Dashboard Access", "Platform Overview", "— Simulations Locked", "— Reports Locked"]
                ).map((f, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-[13px]">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: f.startsWith("—") ? "var(--surface)" : "rgba(184,115,51,0.1)", border: f.startsWith("—") ? "1px solid var(--border)" : "1px solid rgba(184,115,51,0.2)" }}>
                      {!f.startsWith("—") && <Check size={9} style={{ color: "#B87333" }} />}
                    </div>
                    <span style={{ color: f.startsWith("—") ? "var(--text3)" : "var(--text2)" }}>{f.replace("— ", "")}</span>
                  </div>
                ))}
              </div>

              {sub?.active && sub.currentPeriodEnd && (
                <div className="flex items-center gap-2 text-[12px] p-3 rounded-xl"
                  style={{ background: "rgba(184,115,51,0.05)", border: "1px solid rgba(184,115,51,0.12)", color: "var(--text3)" }}>
                  <Calendar size={13} style={{ color: "#B87333" }} />
                  Renews {new Date(sub.currentPeriodEnd).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </div>
              )}
            </motion.div>

            {/* Pricing card */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, ease }}
              className="card p-6 relative overflow-hidden"
              style={{ border: "1px solid rgba(184,115,51,0.22)" }}>
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(184,115,51,0.05), transparent 60%)" }} />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Crown size={15} style={{ color: "#B87333" }} />
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "#B87333" }}>Simulation Access</span>
                </div>

                <div className="mb-1">
                  <span className="text-4xl font-bold tracking-tight" style={{ color: "var(--text)" }}>£4.99</span>
                  <span className="text-[15px] font-normal" style={{ color: "var(--text3)" }}>/mo</span>
                </div>
                <p className="text-[12px] mb-6" style={{ color: "var(--text3)" }}>Everything you need to simulate</p>

                {error && (
                  <p className="text-[12px] mb-4 p-3 rounded-xl" style={{ background: "rgba(220,38,38,0.06)", color: "#dc2626", border: "1px solid rgba(220,38,38,0.14)" }}>{error}</p>
                )}

                {!sub?.active ? (
                  <motion.button
                    onClick={handleSubscribe}
                    disabled={checkoutLoading}
                    whileHover={{ scale: checkoutLoading ? 1 : 1.02 }}
                    whileTap={{ scale: checkoutLoading ? 1 : 0.98 }}
                    className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 mb-3 text-[14px]"
                    style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", boxShadow: "0 4px 14px rgba(184,115,51,0.3)", opacity: checkoutLoading ? 0.7 : 1 }}
                  >
                    {checkoutLoading ? <Loader2 size={16} className="animate-spin" /> : <><Zap size={15} /> Subscribe Now</>}
                  </motion.button>
                ) : (
                  <div className="w-full py-3 rounded-xl text-center text-[13px] font-semibold mb-3"
                    style={{ background: "rgba(184,115,51,0.08)", color: "#B87333", border: "1px solid rgba(184,115,51,0.22)" }}>
                    ✓ Active Premium
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 mt-3 text-[12px]" style={{ color: "var(--text3)" }}>
                  <Shield size={11} /> Secured by Stripe
                </div>

                <div className="mt-4 p-3 rounded-xl text-[12px]"
                  style={{ background: "rgba(184,115,51,0.05)", border: "1px solid rgba(184,115,51,0.12)", color: "var(--text3)" }}>
                  <p className="font-medium mb-1" style={{ color: "var(--text2)" }}>🧪 Test Mode</p>
                  Use card <code style={{ color: "#B87333" }}>4242 4242 4242 4242</code>, any future date, any CVC.
                </div>
              </div>
            </motion.div>

          </div>
        )}
      </div>
    </DashboardShell>
  );
}
