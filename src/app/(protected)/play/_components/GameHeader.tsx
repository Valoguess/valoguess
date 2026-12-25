"use client";

import { LogOut } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/gameStore";
import { useRoomTimer } from "@/hooks/useRoomTimer";
import { DEFAULT_AVATARS } from "@/consts";
import { ThemeToggle } from "@/components/ThemeToggle";

type GameHeaderProps = {
  turnOwner: "you" | "opponent" | "opponent-thinking" | "freeform";
  userNosUsed: number;
  opponentNosUsed: number;
  userName?: string;
  opponentName?: string;
  userAvatar?: string | null;
  opponentAvatar?: string | null;
  nosMax?: number;
  round?: number;
  maxRounds?: number;
  onLeave?: () => void;
};

export function GameHeader({
  turnOwner,
  userNosUsed,
  opponentNosUsed,
  userName = "You",
  opponentName = "Opponent",
  userAvatar,
  opponentAvatar,
  nosMax = 5,
  round = 1,
  maxRounds = 10,
  onLeave,
}: GameHeaderProps) {
  const isMyTurn = turnOwner === "you";
  const isOpponentTurn = turnOwner === "opponent" || turnOwner === "opponent-thinking";

  return (
    <header className="border-b border-vg-line bg-vg-rail text-vg-ink relative select-none">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6 md:gap-8 px-3 sm:px-6 py-2.5 sm:py-3 max-w-[1800px] mx-auto">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          {onLeave && (
            <button
              type="button"
              onClick={onLeave}
              className="flex items-center gap-1.5 px-2.5 py-1.5 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] transition text-xs font-semibold cursor-pointer shrink-0"
              title="Leave Match"
              aria-label="Leave Match"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Leave</span>
            </button>
          )}

          <PlayerDuelSide
            align="left"
            name={userName}
            badge="You"
            badgeClass="bg-[#E8454E] text-[#FAF7F0]"
            avatar={userAvatar || DEFAULT_AVATARS.USER}
            nosUsed={userNosUsed}
            nosMax={nosMax}
            isTurn={isMyTurn}
          />
        </div>

        <DuelScoreboard round={round} maxRounds={maxRounds} turnOwner={turnOwner} />

        <div className="flex items-center justify-end gap-2 sm:gap-3 min-w-0">
          <PlayerDuelSide
            align="right"
            name={opponentName}
            badge="Rival"
            badgeClass="bg-[#147555] text-[#FAF7F0]"
            avatar={opponentAvatar || DEFAULT_AVATARS.OPPONENT}
            nosUsed={opponentNosUsed}
            nosMax={nosMax}
            isTurn={isOpponentTurn}
          />
          <ThemeToggle className="hidden sm:flex shrink-0" />
        </div>
      </div>
    </header>
  );
}

function DuelScoreboard({
  round,
  maxRounds,
  turnOwner,
}: {
  round: number;
  maxRounds: number;
  turnOwner: "you" | "opponent" | "opponent-thinking" | "freeform";
}) {
  const maxRoundsDisplay = maxRounds === -1 || maxRounds <= 0 ? "∞" : maxRounds;
  const { game } = useGameStore();
  const { timeLeft, formattedTime, isInfinite } = useRoomTimer({ game });

  const timerText =
    isInfinite || timeLeft === -1
      ? "∞"
      : timeLeft > 0
        ? formattedTime
        : "00:00";

  return (
    <div className="flex flex-col items-center shrink-0">
      <div className="flex items-center gap-1.5 text-xs font-medium text-vg-ink-muted">
        <span className="font-semibold text-vg-ink-soft">Round {round}</span>
        <span>/</span>
        <span className="font-mono">{maxRoundsDisplay}</span>
      </div>

      <div className="font-mono text-xl sm:text-2xl md:text-3xl font-bold tabular-nums text-vg-ink leading-none tracking-tight mt-0.5">
        {timerText}
      </div>

      <div className="mt-1.5">
        {turnOwner === "you" ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#147555] text-[#FAF7F0] text-[11px] font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FAF7F0]" />
            Your turn
          </span>
        ) : turnOwner === "opponent-thinking" || turnOwner === "opponent" ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E5A93C] text-[#1D1E20] text-[11px] font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1D1E20] animate-pulse" />
            Rival&apos;s turn
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8454E] text-[#FAF7F0] text-[11px] font-bold">
            Freeform
          </span>
        )}
      </div>
    </div>
  );
}

function PlayerDuelSide({
  name,
  badge,
  badgeClass,
  avatar,
  nosUsed,
  nosMax,
  align,
  isTurn,
}: {
  name: string;
  badge: string;
  badgeClass: string;
  avatar: string;
  nosUsed: number;
  nosMax: number;
  align: "left" | "right";
  isTurn?: boolean;
}) {
  const isRight = align === "right";

  return (
    <div
      className={cn(
        "flex items-center gap-2.5 sm:gap-3 min-w-0",
        isRight && "flex-row-reverse",
      )}
    >
      <div
        className={cn(
          "relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full p-[2px] transition-all shrink-0",
          isTurn
            ? isRight
              ? "ring-2 ring-[#E5A93C] ring-offset-2 ring-offset-vg-rail"
              : "ring-2 ring-vg-accent ring-offset-2 ring-offset-vg-rail"
            : "ring-1 ring-vg-line-strong",
        )}
      >
        <div className="h-full w-full overflow-hidden rounded-full bg-vg-surface-alt relative">
          <Image src={avatar} alt={name} fill className="object-cover" />
        </div>
      </div>

      <div
        className={cn(
          "flex flex-col justify-center min-w-0",
          isRight ? "items-end text-right" : "items-start text-left",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-2",
            isRight && "flex-row-reverse",
          )}
        >
          <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-vg-ink truncate max-w-[90px] sm:max-w-[150px] md:max-w-none">
            {name}
          </span>

          <span
            className={cn(
              "hidden sm:inline-flex px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide",
              badgeClass,
            )}
          >
            {badge}
          </span>
        </div>

        <div
          className={cn(
            "mt-0.5 flex items-center gap-2",
            isRight && "flex-row-reverse",
          )}
        >
          <span className="text-xs font-medium text-vg-ink-muted">
            No&apos;s
          </span>
          <span className="font-mono text-xs font-bold text-vg-ink tabular-nums">
            {nosUsed}/{nosMax === -1 ? "∞" : nosMax}
          </span>

          {nosMax > 0 && nosMax <= 10 && (
            <div
              className={cn(
                "hidden sm:flex gap-1 items-center",
                isRight && "flex-row-reverse",
              )}
            >
              {Array.from({ length: nosMax }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-2.5 w-2.5 rounded-full border transition-colors",
                    i < nosUsed
                      ? "bg-[#E8454E] border-[#9E262D] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                      : "bg-vg-well border-vg-line",
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
