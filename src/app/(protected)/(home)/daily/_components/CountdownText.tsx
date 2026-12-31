"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface CountdownTextProps {
  targetIso: string;
  className?: string;
}

function formatRemaining(targetMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, "0"))
    .join(":");
}

export function CountdownText({ targetIso, className }: CountdownTextProps) {
  const [label, setLabel] = useState<string>("--:--:--");

  useEffect(() => {
    const targetMs = Date.parse(targetIso);
    if (Number.isNaN(targetMs)) {
      setLabel("00:00:00");
      return;
    }

    const update = () => {
      setLabel(formatRemaining(targetMs, Date.now()));
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  return <span className={cn("font-mono tabular-nums", className)}>{label}</span>;
}
