"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [subscriptionActive, setSubscriptionActive] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/subscription/status")
        .then((r) => r.json())
        .then((d) => setSubscriptionActive(d.active));
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg2)" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(184,115,51,0.2)", borderTopColor: "#B87333" }} />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg2)" }}>
      <Sidebar subscriptionActive={subscriptionActive} />
      <main className="flex-1 ml-60 min-h-screen overflow-y-auto" style={{ background: "var(--bg2)" }}>
        {children}
      </main>
    </div>
  );
}
