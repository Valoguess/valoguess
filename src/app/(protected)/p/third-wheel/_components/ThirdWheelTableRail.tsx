"use client";

import {
  Calendar,
  Check,
  Disc3,
  Flag,
  Globe,
  Lock,
  Sparkles,
  Target,
  User as UserIcon,
} from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { getPlayerBanner } from "@/consts";
import { usePartyStore } from "@/store/partyStore";
import { useAuthStore } from "@/store/authStore";
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";

interface ThirdWheelTableRailProps {
  game: ThirdWheelGameDTO;
  myId?: string;
}

const agentMap = new Map(AGENTS.map((agent) => [agent.id, agent]));

export function ThirdWheelTableRail({ game, myId }: ThirdWheelTableRailProps) {
  const { party } = usePartyStore();
  const { user } = useAuthStore();
  const state = game.state;

  if (!state) return null;

  const isThirdWheel = state.myRole === "THIRD_WHEEL";
  const secretAgent = state.secretAgent
    ? agentMap.get(state.secretAgent)
    : undefined;
  const thirdWheelPlayer = game.players.find(
    (p) => p.id === state.thirdWheelId,
  );
  const guessers = game.players.filter((p) => p.id !== state.thirdWheelId);
  const myGuesserState = myId ? state.guesserStates[myId] : undefined;
  const maxGuesses = game.settings.guessesPerRound;
  const cluesCount = state.clues.length;
  const cluesTotal = game.settings.cluesPerRound;
  const cluePct =
    cluesTotal > 0 ? Math.min(100, (cluesCount / cluesTotal) * 100) : 0;

  const activeGuessersCount = guessers.filter((p) => {
    const gs = state.guesserStates[p.id];
    return Boolean(gs && !gs.solved && !gs.passed && gs.guessesRemaining > 0);
  }).length;

  const twMember = thirdWheelPlayer
    ? party?.members.find((m) => m.id === thirdWheelPlayer.id)
    : undefined;
  const isTwMe = thirdWheelPlayer?.id === myId;
  const twBanner = getPlayerBanner(
    twMember?.banner ?? (isTwMe ? user?.banner : undefined),
  );
  const twBannerSrc = twBanner.largePath || twBanner.cardPath;
  const twAvatarSrc =
    twMember?.image || (isTwMe ? user?.image : undefined) || twBanner.cardPath;

  const isViewerGuesser = !isThirdWheel;

  return (
    <div className="flex flex-col gap-3 min-w-0">
      <div className="lg:hidden">
        {isThirdWheel && secretAgent ? (
          <div className="card-standee px-3 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-11 w-11 rounded-lg overflow-hidden border-2 border-[#E5A93C] bg-[#1D1E20] shrink-0">
                <AgentPortrait
                  src={secretAgent.iconPath}
                  alt={secretAgent.name}
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-black text-vg-card-ink truncate">
                    {secretAgent.name}
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20] text-[9px] font-display font-black uppercase shrink-0">
                    <Lock className="h-2.5 w-2.5" />
                    Hidden
                  </span>
                </div>
                <p className="text-[11px] font-medium text-vg-card-muted truncate mt-0.5">
                  {secretAgent.role} · {secretAgent.origin} ·{" "}
                  {secretAgent.powerSource}
                </p>
              </div>
            </div>
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-vg-card-chip border border-vg-card-border text-vg-card-muted tabular-nums shrink-0">
              {activeGuessersCount} active
            </span>
          </div>
        ) : (
          <div className="card-standee px-3 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-[#E5A93C] bg-[#1D1E20] shrink-0">
                <img
                  src={twAvatarSrc}
                  alt={thirdWheelPlayer?.name ?? "Third Wheel"}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <p className="text-xs font-medium text-vg-card-muted truncate">
                <span className="font-display font-black text-vg-card-ink">
                  {thirdWheelPlayer?.name ?? "Third Wheel"}
                </span>{" "}
                is hiding an agent
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] font-mono text-[10px] font-black tabular-nums shrink-0">
              {cluesCount}/{cluesTotal} clues
            </span>
          </div>
        )}
      </div>

      <div className="hidden lg:flex flex-col gap-3 min-w-0">
      {isThirdWheel && secretAgent ? (
        <section className="card-standee p-2.5 flex flex-col select-none sm:-rotate-[0.5deg] transition-transform duration-200 hover:rotate-0">
          <div className="px-1.5 pt-0.5 pb-2 flex items-center justify-between">
            <span className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-card-muted">
              Secret Agent
            </span>
            <span className="text-[11px] font-bold text-[#1D1E20] bg-[#E5A93C] px-2 py-0.5 rounded-md flex items-center gap-1">
              <Lock className="h-3 w-3" />
              Hidden
            </span>
          </div>

          <div className="relative h-[220px] xl:h-[255px] overflow-hidden rounded-[10px] bg-[#1D1E20]">
            <AgentPortrait
              src={
                secretAgent.bannerPath || `/agents/banner/${secretAgent.id}.webp`
              }
              alt={secretAgent.name}
              priority
              className="object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1D1E20]/95 via-[#1D1E20]/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-3 px-3.5 flex flex-col items-start text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#34C796]">
                {secretAgent.role}
              </span>
              <h3 className="font-display text-2xl xl:text-3xl font-black tracking-tight text-[#FAF7F0] leading-none mt-0.5">
                {secretAgent.name}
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
                  {secretAgent.powerSource}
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
                  {secretAgent.gender}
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
                  {secretAgent.origin}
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
                  {secretAgent.releaseYear}
                </span>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="card-standee p-2.5 flex flex-col select-none sm:-rotate-[0.5deg] transition-transform duration-200 hover:rotate-0">
          <div className="px-1.5 pt-0.5 pb-2 flex items-center justify-between">
            <span className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-card-muted">
              Hidden Target
            </span>
            <span className="text-[11px] font-bold text-[#1D1E20] bg-[#E5A93C] px-2 py-0.5 rounded-md flex items-center gap-1">
              <Disc3 className="h-3 w-3" />
              Mystery
            </span>
          </div>

          <div className="relative h-[200px] xl:h-[235px] overflow-hidden rounded-[10px] bg-[#181A1C] border border-[#E5A93C]/35 flex flex-col items-center justify-center p-4 text-center">
            <img
              src={twBannerSrc}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181A1C] via-[#181A1C]/65 to-[#181A1C]/45" />

            <div className="relative z-10 flex flex-col items-center gap-2.5">
              <div className="relative">
                <div className="h-14 w-14 rounded-full overflow-hidden border-2 border-[#E5A93C] shadow-md bg-[#1D1E20]">
                  <img
                    src={twAvatarSrc}
                    alt={thirdWheelPlayer?.name ?? "Third Wheel"}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center border border-[#181A1C]">
                  <Disc3 className="h-3 w-3" />
                </span>
              </div>

              <div>
                <p className="font-display text-base font-black text-[#FAF7F0] leading-tight">
                  {thirdWheelPlayer?.name ?? "Third Wheel"}
                </p>
                <p className="text-xs font-medium text-[#D6D0C4] mt-0.5">
                  is hiding an agent
                </p>
              </div>
            </div>

            <div className="absolute inset-x-3 bottom-3 z-10 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wide text-[#D6D0C4]">
                <span>Clues dropped</span>
                <span className="font-mono text-[#E5A93C] tabular-nums">
                  {cluesCount}/{cluesTotal}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#E5A93C] transition-[width] duration-300"
                  style={{ width: `${cluePct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2.5 grid grid-cols-2 gap-1.5 text-xs">
            <div className="p-2 rounded-lg bg-vg-card-chip border border-vg-card-border/70 flex items-center gap-2">
              <Target className="h-3.5 w-3.5 text-vg-mint shrink-0" />
              <div className="min-w-0">
                <span className="text-vg-card-muted block text-[10px] font-bold uppercase tracking-wide leading-tight">
                  Guesses
                </span>
                <span className="font-mono font-bold text-vg-card-ink truncate block tabular-nums">
                  {myGuesserState?.guessesRemaining ?? 0}/{maxGuesses}
                </span>
              </div>
            </div>

            <div className="p-2 rounded-lg bg-vg-card-chip border border-vg-card-border/70 flex items-center gap-2">
              <Disc3 className="h-3.5 w-3.5 text-vg-brass shrink-0" />
              <div className="min-w-0">
                <span className="text-vg-card-muted block text-[10px] font-bold uppercase tracking-wide leading-tight">
                  Mode
                </span>
                <span className="font-semibold text-vg-card-ink truncate block">
                  {game.settings.scoringMode === "SPLIT" ? "Split" : "Stump"}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="board-tray p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-vg-line/60">
          <span className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink">
            Guessers
          </span>
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-muted tabular-nums">
            {isThirdWheel
              ? `${activeGuessersCount} active`
              : `${cluesCount}/${cluesTotal} clues`}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          {guessers.map((player) => {
            const isMe = player.id === myId;
            const member = party?.members.find((m) => m.id === player.id);
            const bannerObj = getPlayerBanner(
              member?.banner ?? (isMe ? user?.banner : undefined),
            );
            const avatarSrc =
              member?.image ||
              (isMe ? user?.image : undefined) ||
              bannerObj.cardPath;
            const gs = state.guesserStates[player.id];
            const remaining = gs?.guessesRemaining ?? maxGuesses;
            const solved = Boolean(gs?.solved);
            const passed = Boolean(gs?.passed);
            const outOfGuesses = !solved && !passed && remaining <= 0;

            return (
              <div
                key={player.id}
                className={cn(
                  "rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2",
                  solved
                    ? "bg-vg-mint-bg border-vg-mint/50"
                    : passed || outOfGuesses
                      ? "bg-vg-accent/10 border-vg-accent/40"
                      : "bg-vg-well/80 border-vg-line",
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="h-7 w-7 rounded-full overflow-hidden border border-vg-card-border shrink-0 bg-[#1D1E20]">
                    <img
                      src={avatarSrc}
                      alt={player.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xs font-extrabold text-vg-ink truncate max-w-[92px]">
                        {player.name}
                      </span>
                      {isMe ? (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide leading-none bg-vg-mint-bg text-vg-mint border border-vg-mint/35">
                          You
                        </span>
                      ) : (
                        isViewerGuesser && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide leading-none bg-vg-defense-bg text-vg-defense border border-vg-defense/35">
                            Rival
                          </span>
                        )
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: maxGuesses }).map((_, pipIdx) => (
                        <span
                          key={pipIdx}
                          className={cn(
                            "h-1.5 w-1.5 rounded-full transition-colors",
                            pipIdx < remaining && !solved && !passed
                              ? "bg-vg-brass"
                              : "bg-vg-line-strong",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <span
                  className={cn(
                    "px-2 py-0.5 rounded-md text-[10px] font-display font-bold inline-flex items-center gap-1 shrink-0",
                    solved
                      ? "bg-[#147555] text-[#FAF7F0]"
                      : passed || outOfGuesses
                        ? "bg-[#E8454E] text-[#FAF7F0]"
                        : "bg-vg-surface border border-vg-line text-vg-ink-soft",
                  )}
                >
                  {solved ? (
                    <>
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                      Solved
                    </>
                  ) : passed ? (
                    <>
                      <Flag className="h-2.5 w-2.5" />
                      Passed
                    </>
                  ) : outOfGuesses ? (
                    "No guesses"
                  ) : (
                    "Thinking"
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </section>
      </div>
    </div>
  );
}
