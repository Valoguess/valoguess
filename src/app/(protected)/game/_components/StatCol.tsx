import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCol({
  icon,
  label,
  val,
  valClass,
}: {
  icon: ReactNode;
  label: string;
  val: string;
  valClass?: string;
}) {
  return (
    <div className="flex flex-col items-center bg-[#ECE8E1]/70 border border-[#0F1923]/15 p-3 rounded-xs">
      <div className="mb-1.5 text-[#0F1923]/70">{icon}</div>
      <span className="text-[11px] text-[#4F6070] uppercase tracking-wider font-display font-bold text-center min-h-[1.6rem] flex items-center justify-center leading-tight">
        {label}
      </span>
      <span
        className={cn(
          "text-base font-extrabold text-[#0F1923] mt-1 leading-none font-valorant tabular-nums",
          valClass,
        )}
      >
        {val}
      </span>
    </div>
  );
}
