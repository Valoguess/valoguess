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
  nosMax = 5,
  round = 1,
  maxRounds = 10,
  onLeave,
}: GameHeaderProps) {
  const isMyTurn = turnOwner === "you";
  const isOpponentTurn = turnOwner === "opponent" || turnOwner === "opponent-thinking";

  return (
    <header className="border-b-2 border-[#0F1923] bg-[#0F1923] text-[#ECE8E1] relative select-none">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6 md:gap-8 px-3 sm:px-6 py-2.5 sm:py-3 max-w-[1800px] mx-auto">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          {onLeave && (
            <button
              type="button"
              onClick={onLeave}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] hover:bg-[#FF4655] hover:border-[#FF4655] text-[#ECE8E1]/85 hover:text-white transition text-xs font-display font-bold uppercase tracking-wider cursor-pointer shrink-0"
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
            badge="YOU"
            badgeClass="bg-[#3CF2C4] text-[#0F1923]"
            avatar={DEFAULT_AVATARS.USER}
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
            badge="RIVAL"
            badgeClass="bg-[#FF4655] text-white"
            avatar={DEFAULT_AVATARS.OPPONENT}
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
      <div className="flex items-center gap-1.5">
        <span className="font-valorant text-xs font-extrabold uppercase tracking-[0.18em] text-[#FF4655]">
          Round {round}
        </span>
        <span className="text-[#ECE8E1]/30 text-xs">/</span>
        <span className="text-xs font-mono text-[#ECE8E1]/60 uppercase">
          {maxRoundsDisplay}
        </span>
      </div>

      <div className="font-mono text-xl sm:text-2xl md:text-3xl font-bold tabular-nums text-white leading-none tracking-tight mt-0.5">
        {timerText}
      </div>

      <div className="mt-1">
        {turnOwner === "you" ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-[#3CF2C4] text-[#0F1923] text-xs font-display font-extrabold tracking-wider uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0F1923]" />
            Your Turn
          </span>
        ) : turnOwner === "opponent-thinking" || turnOwner === "opponent" ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-amber-400 text-[#0F1923] text-xs font-display font-extrabold tracking-wider uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0F1923] animate-pulse" />
            Rival Turn
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-[#FF4655] text-white text-xs font-display font-extrabold tracking-wider uppercase">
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
              ? "ring-2 ring-[#FF4655]"
              : "ring-2 ring-[#3CF2C4]"
            : "ring-1 ring-[#ECE8E1]/20",
        )}
      >
        <div className="h-full w-full overflow-hidden rounded-full bg-[#1B2733] relative">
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
          <span className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-white truncate max-w-[90px] sm:max-w-[150px] md:max-w-none">
            {name}
          </span>

          <span
            className={cn(
              "hidden sm:inline-flex px-1.5 py-0.5 rounded-xs text-xs font-display font-extrabold uppercase tracking-wider",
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
          <span className="text-xs font-mono uppercase text-[#ECE8E1]/60">
            No&apos;s
          </span>
          <span className="font-mono text-xs font-bold text-white tabular-nums">
            {nosUsed} / {nosMax === -1 ? "∞" : nosMax}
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
                    "h-2 w-2 rounded-xs transition-colors",
                    i < nosUsed ? "bg-[#FF4655]" : "bg-[#ECE8E1]/20",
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
