"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from "lucide-react";

type Mode = "login" | "register";

const OAUTH_ERRORS: Record<string, string> = {
  PendingAdmin: "Your account is pending admin approval. You'll be notified once approved.",
  VerifyEmail:  "Please verify your @ukbic.co.uk email before signing in. Check your inbox.",
  AccessDenied: "Your account access has been denied. Contact an admin.",
};

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode]         = useState<Mode>("login");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [name, setName]         = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");

  useEffect(() => {
    const oauthError = searchParams.get("error");
    if (oauthError && OAUTH_ERRORS[oauthError]) {
      setError(OAUTH_ERRORS[oauthError]);
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Registration failed"); setLoading(false); return; }
        // Registration succeeded — show the server message (verify email / pending admin)
        setSuccess(data.message ?? "Account created.");
        setLoading(false);
        return;
      }
      const result = await signIn("credentials", { email, password, redirect: false, callbackUrl: "/dashboard" });
      if (result?.error) {
        const e = result.error;
        setError(OAUTH_ERRORS[e] ?? (e.startsWith("Too many") ? e : "Invalid email or password."));
      }
      else router.push("/dashboard");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center relative" style={{ background: "var(--bg2)" }}>
      {/* Subtle grid */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(184,115,51,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(184,115,51,0.04) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        className="w-full max-w-[380px] mx-4 relative z-10"
      >
        <div className="card p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-7">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-white text-[13px] font-bold tracking-tight"
              style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", boxShadow: "0 4px 14px rgba(184,115,51,0.3)" }}>
              UK
            </div>
            <h1 className="font-bold text-[16px] tracking-tight" style={{ color: "var(--text)" }}>UKBIC</h1>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--text3)" }}>Battery Simulation Platform</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 p-1 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            {(["login", "register"] as Mode[]).map((m) => (
              <button key={m} onClick={() => { setMode(m); setError(""); setSuccess(""); }}
                className="flex-1 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-180"
                style={{
                  background: mode === m ? "var(--bg)" : "transparent",
                  color: mode === m ? "var(--text)" : "var(--text2)",
                  boxShadow: mode === m ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                  border: mode === m ? "1px solid var(--border)" : "1px solid transparent",
                }}>
                {m === "login" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form key={mode}
              initial={{ opacity: 0, x: mode === "register" ? 14 : -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: mode === "register" ? -14 : 14 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              onSubmit={handleSubmit}
              className="space-y-3">
              {mode === "register" && <Field label="Full name" value={name} onChange={setName} placeholder="Jane Smith" />}
              <Field label="Email" value={email} onChange={setEmail} type="email" placeholder="you@company.com" />
              <div>
                <label className="block text-[13px] font-medium mb-1.5" style={{ color: "var(--text2)" }}>Password</label>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" required className="input-base w-full px-3.5 py-2.5 text-[13px] pr-10" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                    style={{ color: "var(--text3)" }}>
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {mode === "login" && (
                <div className="flex justify-end">
                  <Link href="/forgot-password" className="text-[12px] transition-colors hover:text-blue-600" style={{ color: "var(--text3)" }}>
                    Forgot password?
                  </Link>
                </div>
              )}

              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-2 text-[12px] px-3 py-2.5 rounded-lg"
                    style={{ background: "rgba(220,38,38,0.06)", color: "#dc2626", border: "1px solid rgba(220,38,38,0.14)" }}>
                    <AlertCircle size={13} /> {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex items-center gap-2 text-[12px] px-3 py-2.5 rounded-lg"
                    style={{ background: "rgba(5,150,105,0.06)", color: "#059669", border: "1px solid rgba(5,150,105,0.14)" }}>
                    <CheckCircle size={13} /> {success}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button type="submit" disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className="w-full py-2.5 rounded-xl font-semibold text-white text-[13px] flex items-center justify-center gap-2 mt-1 glow-blue"
                style={{ background: "linear-gradient(135deg, #B87333, #C8832A)", opacity: loading ? 0.65 : 1 }}>
                {loading ? (
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <>{mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={14} /></>
                )}
              </motion.button>
            </motion.form>
          </AnimatePresence>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
            <span className="text-[11px]" style={{ color: "var(--text3)" }}>or</span>
            <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
          </div>

          <motion.button
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
            className="w-full py-2.5 rounded-xl flex items-center justify-center gap-3 text-[13px] font-medium transition-all"
            style={{ background: "var(--bg)", border: "1px solid var(--border2)", color: "var(--text)", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
            <svg viewBox="0 0 24 24" width="16" height="16">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </motion.button>

          <p className="text-center text-[11px] mt-5" style={{ color: "var(--text3)" }}>
            By continuing you agree to our{" "}
            <a href="#" className="hover:underline" style={{ color: "var(--accent)" }}>Terms</a>{" "}and{" "}
            <a href="#" className="hover:underline" style={{ color: "var(--accent)" }}>Privacy</a>
          </p>
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-center mt-4">
          <Link href="/" className="text-[12px] transition-colors hover:text-black" style={{ color: "var(--text3)" }}>
            ← Back to homepage
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginPageInner />
    </Suspense>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[13px] font-medium mb-1.5" style={{ color: "var(--text2)" }}>{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} required className="input-base w-full px-3.5 py-2.5 text-[13px]" />
    </div>
  );
}
