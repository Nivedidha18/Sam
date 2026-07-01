"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import {
  Users, BarChart3, FileText, CheckCircle, XCircle, Trash2,
  Wind, Thermometer, Crown, ShieldCheck, Clock, AlertCircle,
} from "lucide-react";

/* ── Types ── */
interface AdminUser {
  id: string; name: string | null; email: string; role: string;
  status: string; createdAt: string;
  subscription: { status: string } | null;
  _count: { simulations: number };
}
interface Stats {
  totalUsers: number; subscribers: number;
  totalSims: number; degasCount: number; boilingCount: number;
}
interface SimRun {
  id: string; name: string; type: string; createdAt: string;
  user: { name: string | null; email: string };
  results: string | null;
}

type Tab = "users" | "stats" | "reports";

const STATUS_META: Record<string, { label: string; color: string; bg: string; icon: typeof CheckCircle }> = {
  active:        { label: "Active",         color: "#10b981", bg: "rgba(16,185,129,0.1)",  icon: CheckCircle },
  pending_email: { label: "Verify Email",   color: "#B87333", bg: "rgba(184,115,51,0.1)",  icon: Clock       },
  pending_admin: { label: "Pending Approval",color:"#0891b2", bg: "rgba(8,145,178,0.1)",   icon: Clock       },
  rejected:      { label: "Rejected",       color: "#dc2626", bg: "rgba(220,38,38,0.1)",   icon: XCircle     },
};

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("users");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [reports, setReports] = useState<SimRun[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = (session?.user as any)?.role === "admin";

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/login"); return; }
    if (status === "authenticated" && !isAdmin) { router.push("/dashboard"); return; }
  }, [status, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      fetch("/api/admin/users").then(r => r.json()),
      fetch("/api/admin/stats").then(r => r.json()),
      fetch("/api/admin/reports").then(r => r.json()),
    ]).then(([u, s, r]) => {
      setUsers(u);
      setStats(s);
      setReports(r);
      setLoading(false);
    });
  }, [isAdmin]);

  async function handleUserAction(id: string, action: "approve" | "reject") {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) {
      const updated = await res.json();
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: updated.status } : u));
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user and all their data?")) return;
    await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setUsers(prev => prev.filter(u => u.id !== id));
  }

  if (status === "loading" || loading) {
    return (
      <DashboardShell>
        <div className="p-8 flex items-center justify-center min-h-96">
          <div className="w-6 h-6 rounded-full border-2 animate-spin"
            style={{ borderColor: "rgba(184,115,51,0.2)", borderTopColor: "#B87333" }} />
        </div>
      </DashboardShell>
    );
  }

  if (!isAdmin) return null;

  const pending = users.filter(u => u.status === "pending_admin" || u.status === "pending_email");
  const tabs: { id: Tab; label: string; icon: typeof Users; badge?: number }[] = [
    { id: "users",   label: "Users",   icon: Users,    badge: pending.length || undefined },
    { id: "stats",   label: "Stats",   icon: BarChart3 },
    { id: "reports", label: "Reports", icon: FileText,  badge: reports.length || undefined },
  ];

  return (
    <DashboardShell>
      <div className="p-8 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-7">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={18} style={{ color: "#B87333" }} />
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text)" }}>Admin Panel</h1>
          </div>
          <p className="text-[13px]" style={{ color: "var(--text3)" }}>
            Manage users, view platform stats, and browse simulation reports.
          </p>
          <div className="mt-3 px-3 py-2 rounded-lg text-[12px] inline-flex items-center gap-2"
            style={{ background: "rgba(184,115,51,0.06)", border: "1px solid rgba(184,115,51,0.15)", color: "var(--text3)" }}>
            <AlertCircle size={12} style={{ color: "#B87333" }} />
            To grant admin access: <code className="font-mono text-[11px]" style={{ color: "#B87333" }}>
              UPDATE User SET role=&apos;admin&apos; WHERE email=&apos;you@ukbic.co.uk&apos;;
            </code>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-xl w-fit"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-all relative"
              style={{
                background: tab === t.id ? "var(--bg)" : "transparent",
                color: tab === t.id ? "var(--text)" : "var(--text2)",
                border: tab === t.id ? "1px solid var(--border)" : "1px solid transparent",
                boxShadow: tab === t.id ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
              }}>
              <t.icon size={14} />
              {t.label}
              {t.badge ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: "#B87333", color: "#fff", minWidth: 18, textAlign: "center" }}>
                  {t.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ── USERS TAB ── */}
          {tab === "users" && (
            <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* Pending approval section */}
              {pending.length > 0 && (
                <div className="mb-6">
                  <p className="text-[11px] uppercase tracking-widest font-semibold mb-3" style={{ color: "#B87333" }}>
                    Pending Approval ({pending.length})
                  </p>
                  <div className="space-y-2">
                    {pending.map(u => {
                      const m = STATUS_META[u.status] ?? STATUS_META.active;
                      const Icon = m.icon;
                      return (
                        <div key={u.id} className="rounded-xl p-4 flex items-center gap-4"
                          style={{ background: m.bg, border: `1px solid ${m.color}25` }}>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-[14px]" style={{ color: "var(--text)" }}>{u.name ?? "—"}</p>
                            <p className="text-[12px]" style={{ color: "var(--text3)" }}>{u.email}</p>
                          </div>
                          <span className="text-[11px] px-2 py-1 rounded-md flex items-center gap-1"
                            style={{ background: m.bg, color: m.color, border: `1px solid ${m.color}30` }}>
                            <Icon size={11} /> {m.label}
                          </span>
                          {u.status === "pending_admin" && (
                            <div className="flex gap-2">
                              <button onClick={() => handleUserAction(u.id, "approve")}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-semibold"
                                style={{ background: "rgba(16,185,129,0.12)", color: "#10b981", border: "1px solid rgba(16,185,129,0.25)" }}>
                                <CheckCircle size={12} /> Approve
                              </button>
                              <button onClick={() => handleUserAction(u.id, "reject")}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-semibold"
                                style={{ background: "rgba(220,38,38,0.08)", color: "#dc2626", border: "1px solid rgba(220,38,38,0.2)" }}>
                                <XCircle size={12} /> Reject
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* All users table */}
              <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                <div className="px-4 py-3 flex items-center justify-between"
                  style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
                  <p className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--text3)" }}>
                    All Users ({users.length})
                  </p>
                </div>
                <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {users.map(u => {
                    const m = STATUS_META[u.status] ?? STATUS_META.active;
                    const Icon = m.icon;
                    return (
                      <div key={u.id} className="px-4 py-3 flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                          style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
                          {(u.name ?? u.email)[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold truncate" style={{ color: "var(--text)" }}>
                            {u.name ?? "—"}
                            {u.role === "admin" && (
                              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded"
                                style={{ background: "rgba(184,115,51,0.1)", color: "#B87333" }}>admin</span>
                            )}
                          </p>
                          <p className="text-[11px] truncate" style={{ color: "var(--text3)" }}>{u.email}</p>
                        </div>
                        <span className="text-[10px] px-2 py-1 rounded-md flex items-center gap-1 flex-shrink-0"
                          style={{ background: m.bg, color: m.color }}>
                          <Icon size={10} /> {m.label}
                        </span>
                        {u.subscription?.status === "active" && (
                          <span className="flex items-center gap-1 text-[10px] flex-shrink-0" style={{ color: "#B87333" }}>
                            <Crown size={10} /> Premium
                          </span>
                        )}
                        <span className="text-[11px] flex-shrink-0" style={{ color: "var(--text3)" }}>
                          {u._count.simulations} runs
                        </span>
                        <span className="text-[11px] flex-shrink-0" style={{ color: "var(--text3)" }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                        <div className="flex gap-1 flex-shrink-0">
                          {u.status === "pending_admin" && (
                            <>
                              <button onClick={() => handleUserAction(u.id, "approve")}
                                title="Approve"
                                className="w-7 h-7 rounded-lg flex items-center justify-center"
                                style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>
                                <CheckCircle size={12} />
                              </button>
                              <button onClick={() => handleUserAction(u.id, "reject")}
                                title="Reject"
                                className="w-7 h-7 rounded-lg flex items-center justify-center"
                                style={{ background: "rgba(220,38,38,0.08)", color: "#dc2626" }}>
                                <XCircle size={12} />
                              </button>
                            </>
                          )}
                          <button onClick={() => handleDelete(u.id)}
                            title="Delete user"
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ background: "var(--surface)", color: "var(--text3)" }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── STATS TAB ── */}
          {tab === "stats" && stats && (
            <motion.div key="stats" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Total Users",    value: stats.totalUsers,   color: "#B87333", icon: Users },
                  { label: "Subscribers",    value: stats.subscribers,  color: "#10b981", icon: Crown },
                  { label: "Total Sim Runs", value: stats.totalSims,    color: "#0891b2", icon: BarChart3 },
                  { label: "De-Gas Runs",    value: stats.degasCount,   color: "#A0683A", icon: Wind },
                  { label: "Boiling Saves",  value: stats.boilingCount, color: "#059669", icon: Thermometer },
                ].map((s, i) => (
                  <motion.div key={s.label}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                    className="rounded-2xl p-6"
                    style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <s.icon size={15} style={{ color: s.color }} />
                      <p className="text-[12px] font-medium" style={{ color: "var(--text3)" }}>{s.label}</p>
                    </div>
                    <p className="text-[36px] font-bold tracking-tight" style={{ color: s.color }}>{s.value}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── REPORTS TAB ── */}
          {tab === "reports" && (
            <motion.div key="reports" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {reports.length === 0 ? (
                <div className="text-center py-20 rounded-2xl"
                  style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                  <FileText size={36} className="mx-auto mb-3" style={{ color: "var(--text3)" }} />
                  <p style={{ color: "var(--text3)" }}>No simulation runs yet.</p>
                </div>
              ) : (
                <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                  <div className="px-4 py-3" style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
                    <p className="text-[11px] uppercase tracking-widest font-semibold" style={{ color: "var(--text3)" }}>
                      All Runs ({reports.length})
                    </p>
                  </div>
                  <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                    {reports.map(r => {
                      const isDegas = r.type === "degas";
                      const Icon = isDegas ? Wind : Thermometer;
                      const color = isDegas ? "#A0683A" : "#0891b2";
                      const results = r.results ? JSON.parse(r.results) : {};
                      return (
                        <div key={r.id} className="px-4 py-3 flex items-center gap-4">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: `${color}12`, border: `1px solid ${color}22` }}>
                            <Icon size={14} style={{ color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-semibold truncate" style={{ color: "var(--text)" }}>{r.name}</p>
                            <p className="text-[11px] truncate" style={{ color: "var(--text3)" }}>
                              {r.user.name ?? r.user.email} · {new Date(r.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="hidden md:flex gap-3">
                            {Object.entries(results).slice(0, 2).map(([k, v]) => (
                              <div key={k} className="text-right">
                                <p className="text-[10px]" style={{ color: "var(--text3)" }}>{k}</p>
                                <p className="text-[12px] font-semibold" style={{ color }}>{String(v)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardShell>
  );
}
