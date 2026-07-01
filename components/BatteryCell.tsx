"use client";

import { motion } from "framer-motion";

interface BatteryCellProps {
  charge?: number;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function BatteryCell({ charge = 80, size = "md", animated = true }: BatteryCellProps) {
  const sizeMap = {
    sm: { w: 60, h: 120, r: 8 },
    md: { w: 100, h: 200, r: 12 },
    lg: { w: 160, h: 320, r: 16 },
  };
  const { w, h, r } = sizeMap[size];
  const fillHeight = (h - 20) * (charge / 100);
  const fillY = h - 10 - fillHeight;

  const color =
    charge > 60 ? "#10b981" : charge > 30 ? "#f59e0b" : "#ef4444";

  return (
    <svg width={w + 20} height={h + 30} viewBox={`0 0 ${w + 20} ${h + 30}`}>
      {/* Terminal cap */}
      <rect
        x={(w + 20) / 2 - 12}
        y={2}
        width={24}
        height={14}
        rx={4}
        fill="rgba(255,255,255,0.15)"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth={1}
      />
      {/* Body */}
      <rect
        x={10}
        y={14}
        width={w}
        height={h}
        rx={r}
        fill="rgba(2,8,23,0.8)"
        stroke="rgba(6,182,212,0.4)"
        strokeWidth={1.5}
      />
      {/* Charge fill */}
      <clipPath id={`clip-${size}`}>
        <rect x={10} y={14} width={w} height={h} rx={r} />
      </clipPath>
      <motion.rect
        x={10}
        y={animated ? h + 14 : fillY + 14}
        width={w}
        height={fillHeight}
        fill={`url(#grad-${size})`}
        clipPath={`url(#clip-${size})`}
        initial={animated ? { y: h + 14, height: 0 } : false}
        animate={animated ? { y: fillY + 14, height: fillHeight } : undefined}
        transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
      />
      {/* Gradient */}
      <defs>
        <linearGradient id={`grad-${size}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {/* Glow overlay */}
      <motion.rect
        x={10}
        y={fillY + 14}
        width={w}
        height={4}
        fill={color}
        clipPath={`url(#clip-${size})`}
        opacity={0.8}
        animate={animated ? { opacity: [0.4, 1, 0.4] } : undefined}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Grid lines */}
      {[0.25, 0.5, 0.75].map((frac, i) => (
        <line
          key={i}
          x1={14}
          y1={14 + h * frac}
          x2={w + 6}
          y2={14 + h * frac}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={1}
        />
      ))}
      {/* Percentage text */}
      <text
        x={(w + 20) / 2}
        y={h / 2 + 18}
        textAnchor="middle"
        fill="rgba(255,255,255,0.9)"
        fontSize={size === "lg" ? 28 : size === "md" ? 18 : 12}
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {charge}%
      </text>
    </svg>
  );
}
