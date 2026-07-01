"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Check, X, Loader2, Zap, Shield } from "lucide-react";

interface SubscriptionModalProps {
  open: boolean;
  onClose: () => void;
}

export function SubscriptionModal({ open, onClose }: SubscriptionModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubscribe() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/subscription/create-checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? "Something went wrong");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="w-full max-w-md pointer-events-auto relative"
            >
              <div className="glass rounded-3xl p-8 relative overflow-hidden" style={{ border: "1px solid rgba(6,182,212,0.3)" }}>
                <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 0%, rgba(6,182,212,0.08), transparent 60%)" }} />

                <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors z-10" style={{ color: "#64748b" }}>
                  <X size={16} />
                </button>

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)" }}>
                      <Crown size={22} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-white font-bold text-xl">Simulation Access</h2>
                      <p className="text-sm" style={{ color: "#64748b" }}>Unlock all premium features</p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-center py-6 mb-6 rounded-2xl" style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.15)" }}>
                    <div className="text-5xl font-bold text-white mb-1">
                      £4.99<span className="text-xl font-normal text-slate-400">/month</span>
                    </div>
                    <p className="text-sm" style={{ color: "#64748b" }}>Billed monthly · Cancel anytime</p>
                  </div>

                  {/* Features */}
                  <div className="space-y-3 mb-6">
                    {["Unlimited Simulations", "Battery Analysis", "Export Reports", "Premium Rendering", "Priority Support", "Advanced Electrochemical Models"].map((f, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)" }}>
                          <Check size={11} style={{ color: "#10b981" }} />
                        </div>
                        <span className="text-sm" style={{ color: "#cbd5e1" }}>{f}</span>
                      </motion.div>
                    ))}
                  </div>

                  {error && (
                    <p className="text-sm text-red-400 mb-4 p-3 rounded-xl" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>{error}</p>
                  )}

                  {/* CTA buttons */}
                  <motion.button
                    onClick={handleSubscribe}
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 mb-3"
                    style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", opacity: loading ? 0.7 : 1 }}
                  >
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <><Zap size={16} /> Subscribe · £4.99/month</>}
                  </motion.button>

                  <button onClick={onClose} className="w-full py-3 rounded-2xl text-sm font-medium transition-all hover:bg-white/5" style={{ color: "#64748b", border: "1px solid rgba(255,255,255,0.08)" }}>
                    Restore Purchase
                  </button>

                  <div className="flex items-center justify-center gap-2 mt-4 text-xs" style={{ color: "#475569" }}>
                    <Shield size={12} />
                    Secured by Stripe · Test cards accepted
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
