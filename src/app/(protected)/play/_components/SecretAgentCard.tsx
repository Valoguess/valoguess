"use client";

import { Shield, Lock, Globe, Sparkles, User as UserIcon, Calendar } from "lucide-react";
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
    <section className="overflow-hidden rounded-xs border-2 border-[#0F1923] bg-[#0F1923] text-[#ECE8E1] flex flex-col select-none clip-notch-tr">
      <div className="border-b border-[#ECE8E1]/15 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#FF4655]" />
          <span className="font-valorant text-xs font-extrabold uppercase tracking-wider text-white">
            Your Secret Agent
          </span>
        </div>
        <span className="text-xs font-display font-bold text-[#0F1923] uppercase bg-[#3CF2C4] px-2 py-0.5 rounded-xs flex items-center gap-1">
          <Lock className="h-3 w-3" /> Hidden
        </span>
      </div>

      <div className="relative h-[330px] overflow-hidden bg-[#15212E]">
        <AgentPortrait
          src={agent.bannerPath || `/agents/banner/${agent.id}.webp`}
          alt={agent.name}
          priority
          className="object-cover object-top"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923] via-[#0F1923]/30 to-transparent" />

        <div className="absolute inset-x-0 bottom-4 px-4 flex flex-col items-center text-center">
          <span className="text-xs font-display font-bold uppercase tracking-[0.2em] text-[#3CF2C4] mb-1">
            {agent.role}
          </span>
          <h3 className="font-valorant text-3xl font-black uppercase tracking-wider text-white">
            {agent.name}
          </h3>
        </div>
      </div>

      <div className="border-t border-[#ECE8E1]/15 p-3.5 bg-[#15212E] grid grid-cols-2 gap-2 text-xs">
        <div className="p-2 rounded-xs bg-[#0F1923] border border-[#ECE8E1]/10 flex items-center gap-2">
          <Sparkles className="h-3.5 w-3.5 text-[#FF4655] shrink-0" />
          <div className="min-w-0">
            <span className="text-[#ECE8E1]/50 block text-[11px] uppercase font-display font-bold">
              Source
            </span>
            <span className="font-display font-bold text-white truncate block">
              {agent.powerSource}
            </span>
          </div>
        </div>

        <div className="p-2 rounded-xs bg-[#0F1923] border border-[#ECE8E1]/10 flex items-center gap-2">
          <UserIcon className="h-3.5 w-3.5 text-[#3CF2C4] shrink-0" />
          <div className="min-w-0">
            <span className="text-[#ECE8E1]/50 block text-[11px] uppercase font-display font-bold">
              Gender
            </span>
            <span className="font-display font-bold text-white truncate block">
              {agent.gender}
            </span>
          </div>
        </div>

        <div className="p-2 rounded-xs bg-[#0F1923] border border-[#ECE8E1]/10 flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[#ECE8E1]/50 block text-[11px] uppercase font-display font-bold">
              Origin
            </span>
            <span className="font-display font-bold text-white truncate block">
              {agent.origin}
            </span>
          </div>
        </div>

        <div className="p-2 rounded-xs bg-[#0F1923] border border-[#ECE8E1]/10 flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-[#8C7BFF] shrink-0" />
          <div className="min-w-0">
            <span className="text-[#ECE8E1]/50 block text-[11px] uppercase font-display font-bold">
              Year
            </span>
            <span className="font-mono font-bold text-white truncate block tabular-nums">
              {agent.releaseYear}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
