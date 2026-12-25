"use client";

import { Crown, Play, Shuffle, UserCheck } from "lucide-react";
import { CalloutsGameDTO, CalloutsTeam } from "@/types/callouts";
import { useAuthStore } from "@/store/authStore";
import { usePartyStore } from "@/store/partyStore";
import {
  randomizeCalloutsTeams,
  setCalloutsTeam,
  startGame,
} from "@/socket/emitter";
import { cn } from "@/lib/utils";

interface CalloutsTeamStagingProps {
  game: CalloutsGameDTO;
  myId?: string;
}

export function CalloutsTeamStaging({
  game,
  myId,
}: CalloutsTeamStagingProps) {
  const { user } = useAuthStore();
  const { party } = usePartyStore();
  const isHost = game.hostId === myId;
  const attackPlayers = game.players.filter((p) => p.team === "ATTACK");
  const defensePlayers = game.players.filter((p) => p.team === "DEFENSE");

  const attackIglCount = attackPlayers.filter((p) => p.role === "IGL").length;
  const attackOpCount = attackPlayers.filter(
    (p) => p.role === "OPERATIVE",
  ).length;
  const defenseIglCount = defensePlayers.filter((p) => p.role === "IGL").length;
  const defenseOpCount = defensePlayers.filter(
    (p) => p.role === "OPERATIVE",
  ).length;

  const teamsValid =
    attackIglCount === 1 &&
    attackOpCount >= 1 &&
    defenseIglCount === 1 &&
    defenseOpCount >= 1;

  const renderTeamColumn = (team: CalloutsTeam) => {
    const isAttack = team === "ATTACK";
    const players = isAttack ? attackPlayers : defensePlayers;
    const me = game.players.find((p) => p.id === myId);
    const isMyTeam = me?.team === team;
    const isMyIgl = isMyTeam && me?.role === "IGL";

    return (
      <div
        className={cn(
          "board-tray p-4 sm:p-5 flex flex-col gap-3 border-2",
          isAttack ? "border-vg-accent/45" : "border-vg-defense/45",
        )}
      >
        <div className="flex items-center justify-between border-b border-vg-line pb-2.5">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-3 w-3 rounded-full",
                isAttack ? "bg-vg-accent" : "bg-vg-defense",
              )}
            />
            <h2 className="font-display text-lg font-black tracking-tight text-vg-ink uppercase">
              {isAttack ? "Attack" : "Defense"}
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-vg-ink-muted tabular-nums">
            {players.length} players
          </span>
        </div>

        <div className="space-y-2 flex-1 min-h-[140px]">
          {players.map((player) => {
            const isIgl = player.role === "IGL";
            const isMe = player.id === myId;
            return (
              <div
                key={player.id}
                className={cn(
                  "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border",
                  isIgl
                    ? "bg-[#E5A93C]/14 border-[#E5A93C]/60"
                    : "bg-vg-canvas/75 border-vg-line",
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {(() => {
                    const memberAvatar =
                      (isMe ? user?.image : undefined) ||
                      party?.members.find((m) => m.id === player.id)?.image;
                    return (
                      <div
                        className={cn(
                          "h-8 w-8 rounded-full overflow-hidden flex items-center justify-center font-display text-xs font-black shrink-0",
                          isAttack
                            ? "bg-vg-accent text-[#FAF7F0]"
                            : "bg-[#1D4ED8] text-[#FAF7F0]",
                        )}
                      >
                        {memberAvatar ? (
                          <img
                            src={memberAvatar}
                            alt={player.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          player.name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                    );
                  })()}
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-vg-ink truncate block leading-tight">
                      {player.name}
                      {isMe && (
                        <span className="ml-1.5 text-[11px] text-vg-accent font-semibold">
                          (You)
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-medium text-vg-ink-muted flex items-center gap-1">
                      {isIgl ? (
                        <span className="inline-flex items-center gap-1 text-vg-brass font-bold">
                          <Crown className="h-3 w-3" />
                          IGL · Clue-giver
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="h-3 w-3" />
                          Operative
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {isHost && !isIgl && (
                  <button
                    type="button"
                    onClick={() => setCalloutsTeam(team, "IGL", player.id)}
                    className="px-2 py-1 rounded-md border border-vg-line bg-vg-surface hover:border-vg-brass text-[11px] font-semibold text-vg-ink-soft hover:text-vg-ink transition cursor-pointer shrink-0"
                  >
                    Make IGL
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-vg-line">
          <button
            type="button"
            disabled={isMyIgl}
            onClick={() => setCalloutsTeam(team, "IGL")}
            className={cn(
              "py-2 px-3 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5",
              isMyIgl
                ? "bg-[#E5A93C] border-[#B07712] text-[#1D1E20] cursor-default"
                : "token-btn-surface hover:bg-vg-surface",
            )}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>{isMyIgl ? "You are IGL" : "Be IGL"}</span>
          </button>

          <button
            type="button"
            disabled={isMyTeam && !isMyIgl}
            onClick={() => setCalloutsTeam(team, "OPERATIVE")}
            className={cn(
              "py-2 px-3 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5",
              isMyTeam && !isMyIgl
                ? isAttack
                  ? "bg-vg-accent border-vg-accent text-[#FAF7F0] cursor-default"
                  : "bg-[#1D4ED8] border-[#1D4ED8] text-[#FAF7F0] cursor-default"
                : "token-btn-surface hover:bg-vg-surface",
            )}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>
              {isMyTeam && !isMyIgl ? "On team" : "Join Operatives"}
            </span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-5 py-6 px-3 sm:px-6">
      <div className="text-center space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
          Choose your team &amp; IGL
        </h1>
        <p className="text-xs sm:text-sm text-vg-ink-muted max-w-lg mx-auto">
          Each team needs 1 <strong>IGL</strong> (sees the secret keycard and gives
          one-word clues) and at least 1 <strong>Operative</strong> (flips the cards).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderTeamColumn("ATTACK")}
        {renderTeamColumn("DEFENSE")}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {isHost ? (
          <>
            <button
              type="button"
              onClick={() => randomizeCalloutsTeams()}
              className="h-11 px-5 token-btn-surface hover:bg-vg-surface text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Shuffle className="h-4 w-4 text-vg-ink-muted" />
              <span>Shuffle teams</span>
            </button>

            <button
              type="button"
              disabled={!teamsValid}
              onClick={() => startGame()}
              className={cn(
                "h-11 px-7 font-display text-sm font-extrabold flex items-center gap-2 rounded-xl transition cursor-pointer",
                teamsValid
                  ? "token-btn-red hover:bg-vg-accent-hover active:translate-y-0.5"
                  : "bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
              )}
            >
              <Play className={cn("h-4 w-4", teamsValid && "fill-current")} />
              <span>
                {teamsValid
                  ? "Deal 5×5 Board"
                  : "Need 1 IGL & 1 Operative per team"}
              </span>
            </button>
          </>
        ) : (
          <div className="px-4 py-2.5 rounded-full bg-vg-surface border border-vg-line text-xs font-medium text-vg-ink-muted">
            Waiting for the host to deal the 5×5 board…
          </div>
        )}
      </div>
    </div>
  );
}
