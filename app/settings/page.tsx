"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import { User, Bell, Shield, Palette, Save, CheckCircle } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState(session?.user?.name ?? "");
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const sections = [
    {
      icon: User, label: "Profile", color: "#06b6d4",
      content: (
        <div className="space-y-4">
          <Field label="Name" value={name} onChange={setName} />
          <Field label="Email" value={session?.user?.email ?? ""} onChange={() => {}} disabled />
        </div>
      ),
    },
    {
      icon: Bell, label: "Notifications", color: "#8b5cf6",
      content: (
        <div className="space-y-4">
          <Toggle label="Simulation complete alerts" checked={notifications} onChange={setNotifications} />
          <Toggle label="Email updates & changelog" checked={emailUpdates} onChange={setEmailUpdates} />
        </div>
      ),
    },
    {
      icon: Palette, label: "Appearance", color: "#10b981",
      content: (
        <div className="space-y-3">
          <p className="text-sm" style={{ color: "#64748b" }}>Theme</p>
          <div className="flex gap-3">
            {["Dark", "System"].map((t) => (
              <button key={t} className="px-4 py-2 rounded-xl text-sm font-medium" style={t === "Dark" ? { background: "rgba(6,182,212,0.12)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.3)" } : { background: "rgba(255,255,255,0.04)", color: "#64748b", border: "1px solid rgba(255,255,255,0.07)" }}>
                {t}
              </button>
            ))}
          </div>
        </div>
      ),
    },
    {
      icon: Shield, label: "Security", color: "#f59e0b",
      content: (
        <div className="space-y-3">
          <button className="text-sm px-4 py-2.5 rounded-xl transition-all hover:bg-white/5" style={{ color: "#94a3b8", border: "1px solid rgba(255,255,255,0.08)" }}>
            Change Password
          </button>
          <p className="text-xs" style={{ color: "#475569" }}>Two-factor authentication coming soon.</p>
        </div>
      ),
    },
  ];

  return (
    <DashboardShell>
      <div className="p-8 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">Settings</h1>
          <p className="text-sm" style={{ color: "#64748b" }}>Manage your account preferences</p>
        </motion.div>

        <div className="space-y-4">
          {sections.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="glass rounded-2xl p-6" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${s.color}15`, border: `1px solid ${s.color}30` }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
                <h2 className="text-white font-semibold">{s.label}</h2>
              </div>
              {s.content}
            </motion.div>
          ))}
        </div>

        <motion.div className="mt-6 flex justify-end">
          <motion.button
            onClick={handleSave}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white text-sm"
            style={{ background: saved ? "linear-gradient(135deg, #10b981, #059669)" : "linear-gradient(135deg, #06b6d4, #3b82f6)" }}
          >
            {saved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
          </motion.button>
        </motion.div>
      </div>
    </DashboardShell>
  );
}

function Field({ label, value, onChange, disabled }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: "#94a3b8" }}>{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-4 py-2.5 rounded-xl text-sm text-white"
        style={{ background: disabled ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: disabled ? "#475569" : "#fff" }}
        onFocus={(e) => !disabled && (e.target.style.borderColor = "rgba(6,182,212,0.5)")}
        onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
      />
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm" style={{ color: "#94a3b8" }}>{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className="w-11 h-6 rounded-full relative transition-all duration-200"
        style={{ background: checked ? "rgba(6,182,212,0.6)" : "rgba(255,255,255,0.1)" }}
      >
        <motion.div
          animate={{ x: checked ? 20 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="w-5 h-5 rounded-full absolute top-0.5"
          style={{ background: "#fff" }}
        />
      </button>
    </div>
  );
}
