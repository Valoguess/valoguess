import { cn } from "@/lib/utils";

export function SummaryRow({
  icon,
  label,
  value,
  valueClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-[#0F1923]/10 last:border-0">
      <div className="flex items-center gap-2">
        <div className="text-[#4F6070] shrink-0">{icon}</div>
        <span className="text-xs text-[#324150] font-body font-medium">{label}</span>
      </div>
      <span
        className={cn(
          "text-xs font-bold text-[#0F1923] tabular-nums",
          valueClass,
        )}
      >
        {value}
      </span>
    </div>
  );
}
