"use client";

import { Lock, Globe, Sparkles, User as UserIcon, Calendar } from "lucide-react";
import { Agent } from "@/lib/data";
import { AgentPortrait } from "@/components/AgentPortrait";

type SecretAgentCardProps = {
  agent: Agent;
  time: string;
  round: number;
  maxRounds: number;
  yourTurn: boolean;
  map?: string;
};

export function SecretAgentCard({ agent }: SecretAgentCardProps) {
  return (
    <section className="card-standee p-2.5 flex flex-col select-none sm:-rotate-[0.6deg] transition-transform duration-200 hover:rotate-0">
      <div className="px-1.5 pt-0.5 pb-2 flex items-center justify-between">
        <span className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-card-muted">
          Your Secret Card
        </span>
        <span className="text-[11px] font-bold text-[#1D1E20] bg-[#E5A93C] px-2 py-0.5 rounded-md flex items-center gap-1">
          <Lock className="h-3 w-3" />
          Hidden
        </span>
      </div>

      <div className="relative h-[300px] overflow-hidden rounded-[10px] bg-[#1D1E20]">
        <AgentPortrait
          src={agent.bannerPath || `/agents/banner/${agent.id}.webp`}
          alt={agent.name}
          priority
          className="object-cover object-top"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#1D1E20]/90 via-transparent to-transparent" />

        <div className="absolute inset-x-0 bottom-3 px-3.5 flex flex-col items-start text-left">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#34C796]">
            {agent.role}
          </span>
          <h3 className="font-display text-3xl font-black tracking-tight text-[#FAF7F0] leading-none mt-0.5">
            {agent.name}
          </h3>
        </div>
      </div>

      <div className="pt-2.5 grid grid-cols-2 gap-1.5 text-xs">
        <div className="p-2 rounded-lg bg-vg-card-chip border border-vg-card-border/70 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-vg-accent shrink-0" />
          <div className="min-w-0">
            <span className="text-vg-card-muted block text-[10px] font-bold uppercase tracking-wide leading-tight">
              Power
            </span>
            <span className="font-semibold text-vg-card-ink truncate block">
              {agent.powerSource}
            </span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-vg-card-chip border border-vg-card-border/70 flex items-center gap-2">
          <UserIcon className="h-3.5 w-3.5 text-vg-mint shrink-0" />
          <div className="min-w-0">
            <span className="text-vg-card-muted block text-[10px] font-bold uppercase tracking-wide leading-tight">
              Gender
            </span>
            <span className="font-semibold text-vg-card-ink truncate block">
              {agent.gender}
            </span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-vg-card-chip border border-vg-card-border/70 flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-vg-brass shrink-0" />
          <div className="min-w-0">
            <span className="text-vg-card-muted block text-[10px] font-bold uppercase tracking-wide leading-tight">
              Origin
            </span>
            <span className="font-semibold text-vg-card-ink truncate block">
              {agent.origin}
            </span>
          </div>
        </div>

        <div className="p-2 rounded-lg bg-vg-card-chip border border-vg-card-border/70 flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-[#5D4FC2] dark:text-[#9F93EB] shrink-0" />
          <div className="min-w-0">
            <span className="text-vg-card-muted block text-[10px] font-bold uppercase tracking-wide leading-tight">
              Year
            </span>
            <span className="font-mono font-bold text-vg-card-ink truncate block tabular-nums">
              {agent.releaseYear}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
