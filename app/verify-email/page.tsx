"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle, XCircle, Clock } from "lucide-react";

function Content() {
  const params = useSearchParams();
  const success = params.get("success") === "1";
  const error = params.get("error");

  const states = {
    success: {
      icon: CheckCircle,
      color: "#10b981",
      bg: "rgba(16,185,129,0.08)",
      border: "rgba(16,185,129,0.2)",
      title: "Email verified!",
      body: "Your UKBIC account is active. You can now sign in.",
      action: { label: "Sign in", href: "/login" },
    },
    expired: {
      icon: Clock,
      color: "#B87333",
      bg: "rgba(184,115,51,0.08)",
      border: "rgba(184,115,51,0.2)",
      title: "Link expired",
      body: "The verification link has expired (valid for 24 hours). Register again to get a new link.",
      action: { label: "Back to login", href: "/login" },
    },
    invalid: {
      icon: XCircle,
      color: "#dc2626",
      bg: "rgba(220,38,38,0.08)",
      border: "rgba(220,38,38,0.2)",
      title: "Invalid link",
      body: "This verification link is not recognised. It may have already been used.",
      action: { label: "Back to login", href: "/login" },
    },
    missing: {
      icon: XCircle,
      color: "#dc2626",
      bg: "rgba(220,38,38,0.08)",
      border: "rgba(220,38,38,0.2)",
      title: "Missing token",
      body: "No verification token found in this link.",
      action: { label: "Back to login", href: "/login" },
    },
  };

  const state = success
    ? states.success
    : states[(error as keyof typeof states) ?? "invalid"] ?? states.invalid;
  const Icon = state.icon;

  return (
    <div className="min-h-[100dvh] flex items-center justify-center" style={{ background: "var(--bg2)" }}>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="card p-10 max-w-sm w-full mx-4 text-center"
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ background: state.bg, border: `1px solid ${state.border}` }}
        >
          <Icon size={26} style={{ color: state.color }} />
        </div>
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--text)" }}>{state.title}</h1>
        <p className="text-[13px] mb-6" style={{ color: "var(--text2)" }}>{state.body}</p>
        <Link href={state.action.href}>
          <motion.div
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            className="w-full py-2.5 rounded-xl font-semibold text-white text-[13px] flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}
          >
            {state.action.label}
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
