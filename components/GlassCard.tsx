"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
  accent?: string;
}

export function GlassCard({ children, className, hover = true, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.23, 1, 0.32, 1] }}
      whileHover={hover ? { y: -2, transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } } : undefined}
      whileTap={hover ? { scale: 0.99 } : undefined}
      className={cn("card group", className)}
    >
      <div className="p-5 relative">
        <div className="relative z-10">{children}</div>
      </div>
    </motion.div>
  );
}
