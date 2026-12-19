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
    <div className="flex items-center justify-between py-1.5 border-b border-vg-line last:border-0">
      <div className="flex items-center gap-2">
        <div className="text-vg-ink-muted shrink-0">{icon}</div>
        <span className="text-xs text-vg-ink-soft font-body font-medium">{label}</span>
      </div>
      <span
        className={cn(
          "text-xs font-bold text-vg-ink tabular-nums",
          valueClass,
        )}
      >
        {value}
      </span>
    </div>
  );
}
