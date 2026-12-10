"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  format?: "number" | "clp" | "percent";
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

function formatChilean(
  val: number,
  format: "number" | "clp" | "percent",
  decimals: number
): string {
  const safe = Number.isFinite(val) ? val : 0;
  if (format === "clp") {
    return `$${Math.round(safe).toLocaleString("es-CL")}`;
  }
  if (format === "percent") {
    return `${safe.toLocaleString("es-CL", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}%`;
  }
  return safe.toLocaleString("es-CL", {
    minimumFractionDigits: decimals > 0 ? 1 : 0,
    maximumFractionDigits: decimals,
  });
}

export function AnimatedNumber({
  value,
  format = "number",
  decimals = 1,
  prefix = "",
  suffix = "",
  duration = 0.55,
  className = "",
}: AnimatedNumberProps) {
  const prefersReduced = useReducedMotion();
  const prevValueRef = useRef<number>(value);
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    const from = prevValueRef.current;
    const to = Number.isFinite(value) ? value : 0;
    prevValueRef.current = to;

    if (prefersReduced || Math.abs(to - from) < 0.0001) {
      setDisplay(to);
      return;
    }

    const controls = animate(from, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });

    return () => controls.stop();
  }, [value, duration, prefersReduced]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatChilean(display, format, decimals)}
      {suffix}
    </span>
  );
}
