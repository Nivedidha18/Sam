"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowLeft, CheckCircle, Zap, KeyRound, Eye, EyeOff } from "lucide-react";
import { Particles } from "@/components/Particles";

type Step = "email" | "sent" | "verify" | "newpass" | "done";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const steps: Step[] = ["email", "sent", "verify", "newpass", "done"];
  const stepIndex = steps.indexOf(step);

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setStep("sent");
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setStep("newpass");
  }

  async function handleNewPass(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setStep("done");
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: "#020817" }}>
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(6,182,212,0.07), #020817 70%)" }} />
      <Particles count={20} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md mx-4 relative z-10">
        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {["Request", "Sent", "Verify", "Reset", "Done"].map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <motion.div
                animate={{ scale: i <= stepIndex ? 1.1 : 1 }}
                className="flex flex-col items-center gap-1"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500"
                  style={{
                    background: i < stepIndex ? "#06b6d4" : i === stepIndex ? "rgba(6,182,212,0.2)" : "rgba(255,255,255,0.05)",
                    border: i <= stepIndex ? "1px solid #06b6d4" : "1px solid rgba(255,255,255,0.1)",
                    color: i <= stepIndex ? (i < stepIndex ? "#fff" : "#06b6d4") : "#475569",
                  }}
                >
                  {i < stepIndex ? "✓" : i + 1}
                </div>
              </motion.div>
              {i < 4 && <div className="w-6 h-px transition-colors duration-500" style={{ background: i < stepIndex ? "#06b6d4" : "rgba(255,255,255,0.1)" }} />}
            </div>
          ))}
        </div>

        <div className="glass rounded-3xl p-8 relative overflow-hidden" style={{ border: "1px solid rgba(6,182,212,0.2)" }}>
          <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 0%, rgba(6,182,212,0.05), transparent 60%)" }} />

          <AnimatePresence mode="wait">
            {step === "email" && (
              <StepCard key="email" title="Reset Password" subtitle="Enter your email and we'll send a reset link.">
                <form onSubmit={handleEmail} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>Email Address</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#64748b" }} />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@company.com" className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-slate-600" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} onFocus={(e) => (e.target.style.borderColor = "rgba(6,182,212,0.5)")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
                    </div>
                  </div>
                  <SubmitBtn loading={loading} label="Send Reset Link" />
                </form>
              </StepCard>
            )}

            {step === "sent" && (
              <StepCard key="sent" title="Check Your Email" subtitle={`We sent a reset link to ${email}`}>
                <div className="flex flex-col items-center gap-4 py-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.5 }} className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "rgba(6,182,212,0.1)", border: "1px solid rgba(6,182,212,0.3)" }}>
                    <Mail size={28} style={{ color: "#06b6d4" }} />
                  </motion.div>
                  <p className="text-sm text-center" style={{ color: "#64748b" }}>Didn't receive it? Check your spam or</p>
                  <button onClick={() => setStep("email")} className="text-sm" style={{ color: "#06b6d4" }}>Resend email</button>
                  <SubmitBtn loading={false} label="Enter Verification Code →" onClick={() => setStep("verify")} />
                </div>
              </StepCard>
            )}

            {step === "verify" && (
              <StepCard key="verify" title="Verification" subtitle="Enter the 6-digit code from your email.">
                <form onSubmit={handleVerify} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>Verification Code</label>
                    <div className="relative">
                      <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#64748b" }} />
                      <input type="text" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="123456" maxLength={6} className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-slate-600 tracking-widest text-center" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} onFocus={(e) => (e.target.style.borderColor = "rgba(6,182,212,0.5)")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
                    </div>
                  </div>
                  <SubmitBtn loading={loading} label="Verify Code" />
                </form>
              </StepCard>
            )}

            {step === "newpass" && (
              <StepCard key="newpass" title="New Password" subtitle="Choose a strong new password.">
                <form onSubmit={handleNewPass} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: "#94a3b8" }}>New Password</label>
                    <div className="relative">
                      <input type={showPass ? "text" : "password"} value={newPass} onChange={(e) => setNewPass(e.target.value)} required placeholder="••••••••" className="w-full pl-4 pr-12 py-3 rounded-xl text-sm text-white placeholder-slate-600" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} onFocus={(e) => (e.target.style.borderColor = "rgba(6,182,212,0.5)")} onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2">{showPass ? <EyeOff size={16} style={{ color: "#64748b" }} /> : <Eye size={16} style={{ color: "#64748b" }} />}</button>
                    </div>
                  </div>
                  <SubmitBtn loading={loading} label="Reset Password" />
                </form>
              </StepCard>
            )}

            {step === "done" && (
              <StepCard key="done" title="Password Reset!" subtitle="Your password has been updated successfully.">
                <div className="flex flex-col items-center gap-6 py-4">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.6 }}>
                    <CheckCircle size={56} style={{ color: "#10b981" }} />
                  </motion.div>
                  <Link href="/login" className="w-full">
                    <SubmitBtn loading={false} label="Back to Sign In" />
                  </Link>
                </div>
              </StepCard>
            )}
          </AnimatePresence>
        </div>

        <div className="text-center mt-6">
          <Link href="/login" className="inline-flex items-center gap-2 text-sm transition-colors hover:text-slate-300" style={{ color: "#475569" }}>
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function StepCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <motion.div key={title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="relative z-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}>
          <Zap size={18} className="text-white" />
        </div>
        <div>
          <h2 className="text-white font-bold text-lg leading-none">{title}</h2>
          <p className="text-sm mt-0.5" style={{ color: "#64748b" }}>{subtitle}</p>
        </div>
      </div>
      {children}
    </motion.div>
  );
}

function SubmitBtn({ loading, label, onClick }: { loading: boolean; label: string; onClick?: () => void }) {
  return (
    <motion.button type={onClick ? "button" : "submit"} onClick={onClick} disabled={loading} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: loading ? 1 : 0.98 }} className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2" style={{ background: "linear-gradient(135deg, #06b6d4, #3b82f6)", opacity: loading ? 0.7 : 1 }}>
      {loading ? <motion.div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} /> : label}
    </motion.button>
  );
}
