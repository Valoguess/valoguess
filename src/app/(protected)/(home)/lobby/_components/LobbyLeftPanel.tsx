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
import { GamemodeDrawer } from "./GamemodeDrawer";
import { PartyDrawer } from "./PartyDrawer";

interface LobbyLeftPanelProps {
  questionMode: "PRESET" | "FREEFORM";
  setQuestionMode: (mode: "PRESET" | "FREEFORM") => void;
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
      <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-2.5 select-none">
        <div className="flex items-center justify-center flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setIsGamemodeDrawerOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xs border-2 border-vg-line bg-vg-surface hover:border-vg-line-strong text-vg-ink transition cursor-pointer"
            title="Configure match mode and rules"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#FF4655]" />
            <span className="font-valorant font-bold tracking-wider text-xs uppercase">
              {questionMode === "FREEFORM" ? "Freeform" : "Preset"}
            </span>
            <span className="text-vg-line-strong">/</span>
            <span className="text-vg-ink-soft font-display font-bold uppercase text-xs">
              {questionMode === "FREEFORM"
                ? `${maxNos === -1 ? "∞" : maxNos} No's`
                : `${timer === -1 ? "No timer" : `${timer}s`} · ${questionCount} cards`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsPartyDrawerOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xs border-2 border-vg-line bg-vg-surface hover:border-vg-line-strong text-vg-ink transition cursor-pointer"
            title="Manage party and code"
          >
            <Users className="h-3.5 w-3.5 text-vg-mint" />
            <span className="font-valorant font-bold tracking-wider text-xs uppercase">
              Party
            </span>
            <span className="text-vg-mint font-mono font-bold text-xs">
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
              "flex-1 h-12 font-valorant text-sm font-extrabold tracking-widest uppercase flex items-center justify-center gap-2.5 rounded-xs transition-all duration-150 border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4655]",
              isLaunching
                ? "bg-[#FF4655] border-[#FF4655] text-white cursor-wait"
                : canStart
                  ? "bg-[#FF4655] hover:bg-[#e03847] border-vg-line-strong text-white cursor-pointer active:translate-y-0.5 shadow-[0_6px_16px_-6px_rgba(255,70,85,0.5)]"
                  : "bg-vg-surface-alt border-vg-line text-vg-ink-muted cursor-not-allowed",
            )}
          >
            {isLaunching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Launching...</span>
              </>
            ) : (
              <>
                <Play className={cn("h-4 w-4", canStart && "fill-current")} />
                <span>
                  {hasOpponent
                    ? isHost
                      ? "Start Match"
                      : "Waiting for Host"
                    : "Waiting for Rival"}
                </span>
              </>
            )}
          </button>

          {party !== null && (
            <button
              type="button"
              disabled={isLaunching}
              onClick={onLeaveParty}
              className="h-12 px-3.5 rounded-xs border-2 border-vg-line bg-vg-surface hover:bg-[#FF4655] hover:border-vg-line-strong hover:text-white text-vg-ink transition flex items-center justify-center cursor-pointer active:translate-y-0.5"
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
