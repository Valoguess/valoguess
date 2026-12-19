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
    <div className="flex flex-col items-center bg-vg-surface-alt/70 border border-vg-line p-3 rounded-xs">
      <div className="mb-1.5 text-vg-ink-muted">{icon}</div>
      <span className="text-[11px] text-vg-ink-muted uppercase tracking-wider font-display font-bold text-center min-h-[1.6rem] flex items-center justify-center leading-tight">
        {label}
      </span>
      <span
        className={cn(
          "text-base font-extrabold text-vg-ink mt-1 leading-none font-valorant tabular-nums",
          valClass,
        )}
      >
        {val}
      </span>
    </div>
  );
}
