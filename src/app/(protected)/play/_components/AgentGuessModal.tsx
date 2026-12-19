"use client";

import { useState } from "react";
import { Crosshair, Search, Check } from "lucide-react";
import { AGENTS, Role } from "@/lib/data";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { AgentPortrait } from "@/components/AgentPortrait";

interface AgentGuessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmGuess: (agentId: string) => void;
  eliminatedIds: Set<string>;
  guessesRemaining: number;
}

export function AgentGuessModal({
  isOpen,
  onClose,
  onConfirmGuess,
  eliminatedIds,
  guessesRemaining,
}: AgentGuessModalProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");

  const filteredAgents = AGENTS.filter((a) => {
    const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "ALL" || a.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const selectedAgent = AGENTS.find((a) => a.id === selectedAgentId);

  const handleConfirm = () => {
    if (selectedAgentId) {
      onConfirmGuess(selectedAgentId);
      setSelectedAgentId(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-lg max-h-[90vh] flex flex-col bg-vg-canvas border-2 border-vg-line-strong text-vg-ink shadow-2xl p-4 sm:p-6 rounded-xs select-none">
        <DialogHeader className="border-b-2 border-vg-line pb-3 text-left shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xs bg-[#FF4655] border-2 border-vg-line-strong flex items-center justify-center text-white shrink-0">
              <Crosshair className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-valorant text-lg sm:text-xl font-extrabold tracking-wider text-vg-ink uppercase">
                Lock In Final Guess
              </DialogTitle>
              <p className="text-xs text-vg-ink-muted font-body mt-0.5">
                Guesses remaining:{" "}
                <span className="font-mono font-bold text-[#FF4655]">
                  {guessesRemaining === -1 ? "Unlimited" : guessesRemaining}
                </span>
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 mt-3 shrink-0">
          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
            {(
              ["ALL", "Duelist", "Initiator", "Controller", "Sentinel"] as const
            ).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "px-2.5 py-1 text-xs font-display font-bold uppercase tracking-wider rounded-xs border-2 transition cursor-pointer whitespace-nowrap shrink-0",
                  roleFilter === r
                    ? "bg-[#0F1923] border-[#0F1923] text-white"
                    : "bg-vg-surface border-vg-line text-vg-ink-soft hover:border-vg-line-strong",
                )}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-40">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-vg-ink-muted" />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="pl-8 h-8 bg-vg-surface border-2 border-vg-line text-xs text-vg-ink placeholder-vg-ink-muted rounded-xs w-full"
            />
          </div>
        </div>

        <div className="mt-3 flex-1 min-h-0 max-h-[44vh] sm:max-h-80 overflow-y-auto pr-1 grid grid-cols-3 min-[400px]:grid-cols-4 sm:grid-cols-5 gap-2">
          {filteredAgents.map((agent) => {
            const isEliminated = eliminatedIds.has(agent.id);
            const isSelected = selectedAgentId === agent.id;

            return (
              <button
                key={agent.id}
                type="button"
                onClick={() =>
                  setSelectedAgentId(isSelected ? null : agent.id)
                }
                className={cn(
                  "flex flex-col items-center p-2 rounded-xs border-2 transition-all text-left relative cursor-pointer",
                  isSelected
                    ? "border-[#FF4655] bg-[#FF4655] text-white"
                    : isEliminated
                      ? "border-vg-line bg-vg-surface/50 text-vg-ink-muted opacity-60 hover:opacity-90"
                      : "border-vg-line bg-vg-surface text-vg-ink hover:border-vg-line-strong",
                )}
              >
                <div className="relative h-14 w-14 rounded-xs overflow-hidden bg-[#0F1923] border border-vg-line mb-1.5 shrink-0">
                  <AgentPortrait
                    src={agent.iconPath}
                    alt={agent.name}
                    className={cn(
                      "object-cover object-top",
                      isEliminated && !isSelected && "grayscale opacity-60",
                    )}
                  />
                </div>

                <span className="font-valorant text-xs font-bold tracking-wider uppercase truncate w-full text-center">
                  {agent.name}
                </span>

                <span
                  className={cn(
                    "text-[11px] font-display font-semibold uppercase truncate",
                    isSelected ? "text-white/90" : "text-vg-ink-muted",
                  )}
                >
                  {agent.role}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t-2 border-vg-line flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-vg-surface p-3 rounded-xs shrink-0">
          {selectedAgent ? (
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-xs overflow-hidden border-2 border-[#FF4655] bg-[#0F1923] shrink-0">
                <AgentPortrait
                  src={selectedAgent.iconPath}
                  alt={selectedAgent.name}
                  className="object-cover object-top"
                />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[11px] font-display text-[#FF4655] uppercase font-bold tracking-wider">
                  Target Locked
                </span>
                <span className="font-valorant font-extrabold text-base text-vg-ink tracking-wider uppercase">
                  {selectedAgent.name}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-vg-ink-muted font-body">
              Select an agent to confirm your guess.
            </div>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedAgentId}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xs bg-[#FF4655] hover:bg-[#e03847] border-2 border-vg-line-strong disabled:opacity-40 disabled:pointer-events-none text-white font-valorant font-extrabold text-xs tracking-[0.14em] uppercase transition flex items-center justify-center gap-2 cursor-pointer active:translate-y-0.5"
          >
            <Check className="h-4 w-4" />
            <span>Confirm</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
