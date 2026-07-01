"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  LayoutDashboard, FlaskConical, FileText,
  CreditCard, Settings, LogOut, Crown, Lock, ShieldCheck,
} from "lucide-react";

const navItems = [
  { href: "/dashboard",    icon: LayoutDashboard, label: "Dashboard" },
  { href: "/simulations",  icon: FlaskConical,    label: "Simulations" },
  { href: "/reports",      icon: FileText,        label: "Reports" },
  { href: "/subscription", icon: CreditCard,      label: "Subscription" },
  { href: "/settings",     icon: Settings,        label: "Settings" },
];

interface SidebarProps { subscriptionActive?: boolean; }

export function Sidebar({ subscriptionActive }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === "admin";
  const initials = (session?.user?.name ?? session?.user?.email ?? "U")[0].toUpperCase();

  return (
    <motion.aside
      initial={{ x: -256, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
      className="fixed left-0 top-0 h-screen w-60 flex flex-col z-40"
      style={{
        background: "var(--bg)",
        borderRight: "1px solid var(--border)",
        boxShadow: "2px 0 8px rgba(0,0,0,0.04)",
      }}
    >
      {/* Logo — matches landing/login */}
      <div className="px-4 pt-5 pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md flex items-center justify-center text-white text-[11px] font-bold tracking-tight flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
            UK
          </div>
          <div>
            <span className="font-bold text-[14px] leading-none tracking-tight" style={{ color: "var(--text)" }}>UKBIC</span>
            {subscriptionActive ? (
              <div className="flex items-center gap-1 mt-0.5">
                <Crown size={9} style={{ color: "#B87333" }} />
                <span className="text-[10px] font-medium" style={{ color: "#B87333" }}>Premium</span>
              </div>
            ) : (
              <div className="mt-0.5">
                <span className="text-[10px]" style={{ color: "var(--text3)" }}>Free Plan</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
        {[...navItems, ...(isAdmin ? [{ href: "/admin", icon: ShieldCheck, label: "Admin" }] : [])].map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const isLocked = item.href === "/simulations" && !subscriptionActive;
          return (
            <Link key={item.href} href={item.href}>
              <div className="relative group">
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg"
                    style={{ background: "rgba(184,115,51,0.08)", border: "1px solid rgba(184,115,51,0.14)" }}
                    transition={{ type: "spring", duration: 0.32, bounce: 0.1 }}
                  />
                )}
                <div
                  className="relative flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer transition-colors duration-120"
                  style={{ color: isActive ? "#B87333" : "var(--text2)" }}
                  onMouseEnter={(e) => { if (!isActive) { (e.currentTarget as HTMLElement).style.color = "var(--text)"; (e.currentTarget as HTMLElement).style.background = "var(--surface)"; } }}
                  onMouseLeave={(e) => { if (!isActive) { (e.currentTarget as HTMLElement).style.color = "var(--text2)"; (e.currentTarget as HTMLElement).style.background = "transparent"; } }}
                >
                  <item.icon size={15} className="flex-shrink-0" strokeWidth={isActive ? 2 : 1.6} />
                  <span className="text-[13px] font-medium">{item.label}</span>
                  {isLocked && (
                    <span className="ml-auto">
                      <Lock size={11} style={{ color: "#B87333", opacity: 0.7 }} />
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="px-2.5 pb-4 pt-3 space-y-1" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          <div className="w-7 h-7 rounded-md flex items-center justify-center text-[11px] font-bold flex-shrink-0 text-white"
            style={{ background: "linear-gradient(135deg, #B87333, #C8832A)" }}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium truncate leading-none mb-0.5" style={{ color: "var(--text)" }}>{session?.user?.name ?? "User"}</p>
            <p className="text-[11px] truncate" style={{ color: "var(--text3)" }}>{session?.user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg w-full text-[13px] transition-colors"
          style={{ color: "var(--text3)" }}
          onMouseEnter={(e) => { (e.currentTarget.style.color = "var(--text)"); (e.currentTarget.style.background = "var(--surface)"); }}
          onMouseLeave={(e) => { (e.currentTarget.style.color = "var(--text3)"); (e.currentTarget.style.background = "transparent"); }}
        >
          <LogOut size={14} strokeWidth={1.5} />
          <span>Sign out</span>
        </button>
      </div>
    </motion.aside>
  );
}
