import type { SoloRankTier } from "@/lib/solo/types";
import { cn } from "@/lib/utils";

interface SoloRankBadgeProps {
  tier: SoloRankTier;
  className?: string;
}

const RANK_LABELS: Record<SoloRankTier, string> = {
  RADIANT: "Radiant",
  IMMORTAL: "Immortal",
  DIAMOND: "Diamond",
  GOLD: "Gold",
  UNRANKED: "Unranked",
};

const RANK_STYLES: Record<SoloRankTier, string> = {
  RADIANT: "bg-[#E5A93C] text-[#1D1E20]",
  IMMORTAL: "bg-[#E8454E] text-[#FAF7F0]",
  DIAMOND: "bg-[#1D4ED8] text-[#FAF7F0]",
  GOLD: "bg-vg-surface-alt border border-vg-brass/50 text-vg-brass",
  UNRANKED: "bg-vg-surface-alt border border-vg-line text-vg-ink-muted",
};

export function SoloRankBadge({ tier, className }: SoloRankBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-display font-extrabold tracking-tight whitespace-nowrap",
        RANK_STYLES[tier],
        className,
      )}
    >
      {RANK_LABELS[tier]}
    </span>
  );
}
