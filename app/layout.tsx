import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "BattSim — Advanced Battery Simulation",
  description: "Professional battery performance, thermal, and lifecycle simulation powered by real-time electrochemical rendering.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body style={{ background: "#ffffff", color: "#0a0a0a", minHeight: "100dvh", fontFamily: "var(--font-geist-sans)" }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
