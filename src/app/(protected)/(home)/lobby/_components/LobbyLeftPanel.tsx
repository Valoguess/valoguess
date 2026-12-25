"use client";

import { useState } from "react";
import {
  Play,
  LogOut,
  SlidersHorizontal,
  Loader2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Party } from "@/types/party";
import { GuessAgentDifficulty } from "@/types/game";
import { GamemodeDrawer } from "./GamemodeDrawer";
import { PartyDrawer } from "./PartyDrawer";

interface LobbyLeftPanelProps {
  questionMode: "PRESET" | "FREEFORM";
  setQuestionMode: (mode: "PRESET" | "FREEFORM") => void;
  difficulty: GuessAgentDifficulty;
  setDifficulty: (difficulty: GuessAgentDifficulty) => void;
  isHost: boolean;
  party: Party | null;
  opponent: any;
  onStartGame: () => void;
  isStartingGame?: boolean;
  onLeaveParty: () => void;
  timer: number;
  setTimer: (val: number | ((prev: number) => number)) => void;
  maxNos: number;
  setMaxNos: (val: number | ((prev: number) => number)) => void;
  maxGuesses: number;
  setMaxGuesses: (val: number | ((prev: number) => number)) => void;
  questionCount: number;
  setQuestionCount: (val: number | ((prev: number) => number)) => void;
  showMoreOptions?: boolean;
  setShowMoreOptions?: (val: boolean) => void;
  myId?: string;
  userName?: string;
  handleCreateParty: () => void;
  handleJoinPartyWithCode: (code: string) => void;
  handleKickGuest?: (playerId?: string) => void;
  isCreatingOrJoining?: boolean;
  showPartyCode: boolean;
  onToggleRevealCode: () => void;
  handleCopyCode: () => void;
  copied: boolean;
  onOpenInviteDialog?: () => void;
}

export function LobbyLeftPanel({
  questionMode,
  setQuestionMode,
  difficulty,
  setDifficulty,
  isHost,
  party,
  opponent,
  onStartGame,
  isStartingGame = false,
  onLeaveParty,
  timer,
  setTimer,
  maxNos,
  setMaxNos,
  maxGuesses,
  setMaxGuesses,
  questionCount,
  setQuestionCount,
  showMoreOptions = false,
  setShowMoreOptions,
  myId,
  userName = "AGENT",
  handleCreateParty,
  handleJoinPartyWithCode,
  handleKickGuest,
  isCreatingOrJoining = false,
  showPartyCode,
  onToggleRevealCode,
  handleCopyCode,
  copied,
  onOpenInviteDialog,
}: LobbyLeftPanelProps) {
  const [isGamemodeDrawerOpen, setIsGamemodeDrawerOpen] = useState(false);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);

  const hasOpponent = Boolean(opponent);
  const canStart = Boolean(isHost && hasOpponent);
  const isLaunching = Boolean(isStartingGame);
  const memberCount = party?.members?.length || 1;

  return (
    <>
      <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-3 select-none">
        <div className="flex items-center justify-center flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIsGamemodeDrawerOpen(true)}
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 min-h-[40px] px-3.5 py-2 token-btn-surface hover:bg-vg-surface transition cursor-pointer"
            title="Configure match mode and rules"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-vg-accent" />
            <span className="font-semibold text-vg-ink">
              {questionMode === "FREEFORM" ? "Freeform" : "Preset deck"}
            </span>
            <span className="text-vg-line-strong">·</span>
            <span className="text-vg-ink-muted font-medium">
              {questionMode === "FREEFORM"
                ? `${maxNos === -1 ? "∞" : maxNos} No's`
                : `${difficulty === "HARD" ? "Hard" : difficulty === "EASY" ? "Easy" : "Balanced"} · ${timer === -1 ? "No timer" : `${timer}s`} · ${questionCount} cards`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsPartyDrawerOpen(true)}
            className="flex items-center gap-2 min-h-[40px] px-3.5 py-2 token-btn-surface hover:bg-vg-surface transition cursor-pointer"
            title="Manage party and code"
          >
            <Users className="h-3.5 w-3.5 text-vg-mint" />
            <span className="font-semibold text-vg-ink">Room</span>
            <span className="text-vg-mint font-mono font-bold">
              {memberCount}/2
            </span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-2.5 w-full max-w-sm">
          <button
            type="button"
            onClick={onStartGame}
            disabled={isLaunching || !canStart}
            className={cn(
              "flex-1 h-12 font-display text-base font-extrabold tracking-tight flex items-center justify-center gap-2.5 rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
              isLaunching
                ? "token-btn-red cursor-wait"
                : canStart
                  ? "token-btn-red hover:bg-vg-accent-hover cursor-pointer active:translate-y-0.5"
                  : "bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
            )}
          >
            {isLaunching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#FAF7F0]" />
                <span>Dealing cards…</span>
              </>
            ) : (
              <>
                <Play className={cn("h-4 w-4", canStart && "fill-current")} />
                <span>
                  {hasOpponent
                    ? isHost
                      ? "Deal & Start"
                      : "Waiting for host"
                    : "Waiting for rival"}
                </span>
              </>
            )}
          </button>

          {party !== null && (
            <button
              type="button"
              disabled={isLaunching}
              onClick={onLeaveParty}
              className="h-12 px-3.5 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] text-vg-ink transition flex items-center justify-center cursor-pointer active:translate-y-0.5"
              title="Leave Party"
              aria-label="Leave Party"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <GamemodeDrawer
        isOpen={isGamemodeDrawerOpen}
        onOpenChange={setIsGamemodeDrawerOpen}
        isHost={isHost}
        questionMode={questionMode}
        setQuestionMode={setQuestionMode}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        timer={timer}
        setTimer={setTimer}
        maxNos={maxNos}
        setMaxNos={setMaxNos}
        maxGuesses={maxGuesses}
        setMaxGuesses={setMaxGuesses}
        questionCount={questionCount}
        setQuestionCount={setQuestionCount}
        showMoreOptions={showMoreOptions}
        setShowMoreOptions={setShowMoreOptions}
      />

      <PartyDrawer
        isOpen={isPartyDrawerOpen}
        onOpenChange={setIsPartyDrawerOpen}
        party={party}
        isHost={isHost}
        myId={myId}
        userName={userName}
        onLeaveParty={onLeaveParty}
        onCreateParty={handleCreateParty}
        onJoinParty={handleJoinPartyWithCode}
        onKickPlayer={handleKickGuest}
        isCreatingOrJoining={isCreatingOrJoining}
        showPartyCode={showPartyCode}
        onToggleRevealCode={onToggleRevealCode}
        handleCopyCode={handleCopyCode}
        copied={copied}
        onOpenInviteDialog={onOpenInviteDialog}
      />
    </>
  );
}
