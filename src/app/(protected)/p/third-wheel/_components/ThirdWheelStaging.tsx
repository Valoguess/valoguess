"use client";

import { motion } from "framer-motion";
import { Crown, Disc3, Play } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { usePartyStore } from "@/store/partyStore";
import { useAuthStore } from "@/store/authStore";
import { getPlayerBanner } from "@/consts";

interface ThirdWheelStagingProps {
  game: ThirdWheelGameDTO;
  myId?: string;
  onStart: () => void;
}

export function ThirdWheelStaging({
  game,
  myId,
  onStart,
}: ThirdWheelStagingProps) {
  const { party } = usePartyStore();
  const { user } = useAuthStore();
  const isHost = game.hostId === myId;
  const s = game.settings;

  const pickedPlayer = s.startingThirdWheelId
    ? game.players.find((p) => p.id === s.startingThirdWheelId) ?? null
    : null;

  const ruleChips = [
    `${s.rounds} ${s.rounds === 1 ? "Round" : "Rounds"}`,
    s.scoringMode === "SPLIT" ? "Split scoring" : "Stump scoring",
    `${s.boardSize} Agents`,
    `${s.cluesPerRound} Clues`,
    `${s.guessesPerRound} ${s.guessesPerRound === 1 ? "Guess" : "Guesses"}`,
    s.turnTimeSec > 0 ? `${s.turnTimeSec}s Timer` : "Timer Off",
    pickedPlayer ? `Third Wheel: ${pickedPlayer.name}` : "Third Wheel: Random",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="my-auto w-full max-w-2xl mx-auto px-3 sm:px-5 py-4 pb-16 lg:pb-6"
    >
      <div className="board-tray p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
              Ready to deal
            </h1>
            <p className="text-sm text-vg-ink-muted mt-1 max-w-[48ch]">
              {pickedPlayer
                ? `${pickedPlayer.name} is locked as Third Wheel. The other two race to crack the secret agent.`
                : "Everyone gets a turn as Third Wheel. Write sharp clues and keep both guessers off the trail."}
            </p>
          </div>
          <span className="h-11 w-11 rounded-2xl bg-vg-brass/18 border border-vg-brass/45 flex items-center justify-center shrink-0">
            <Disc3 className="h-5 w-5 text-vg-brass" />
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {game.players.map((player) => {
            const isMe = player.id === myId;
            const isLeader = player.id === game.hostId;
            const isPickedTw = s.startingThirdWheelId === player.id;
            const member = party?.members.find((m) => m.id === player.id);
            const bannerObj = getPlayerBanner(
              member?.banner ?? (isMe ? user?.banner : undefined),
            );
            const avatarSrc =
              member?.image ||
              (isMe ? user?.image : undefined) ||
              bannerObj.cardPath;

            return (
              <div
                key={player.id}
                className="card-standee px-3 py-3 flex items-center gap-2.5"
              >
                <div className="h-10 w-10 rounded-full overflow-hidden border border-vg-card-border bg-[#1D1E20] shrink-0">
                  <img
                    src={avatarSrc}
                    alt={player.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-black text-vg-card-ink truncate leading-tight">
                    {player.name}
                  </div>
                  <div className="flex flex-wrap items-center gap-1 mt-1">
                    {isPickedTw && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide leading-none border bg-vg-brass/15 text-vg-brass border-vg-brass/35">
                        <Disc3 className="h-2.5 w-2.5" />
                        Third Wheel
                      </span>
                    )}
                    {isMe && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide leading-none border bg-vg-mint-bg text-vg-mint border-vg-mint/35">
                        You
                      </span>
                    )}
                    {isLeader && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide leading-none border bg-vg-brass/15 text-vg-brass border-vg-brass/35">
                        <Crown className="h-2.5 w-2.5" />
                        Host
                      </span>
                    )}
                    {!isMe && !isLeader && !isPickedTw && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide leading-none border bg-vg-defense-bg text-vg-defense border-vg-defense/35">
                        Guesser
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-vg-line">
          {ruleChips.map((chip) => (
            <span
              key={chip}
              className="px-2.5 py-1 rounded-lg bg-vg-well border border-vg-line text-[11px] font-semibold text-vg-ink-soft"
            >
              {chip}
            </span>
          ))}
        </div>

        {isHost ? (
          <button
            type="button"
            onClick={onStart}
            className="w-full py-3.5 px-5 token-btn-red text-sm font-display font-black tracking-tight inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>Deal Round 1</span>
          </button>
        ) : (
          <div className="w-full py-3 px-4 rounded-xl bg-vg-surface-alt border border-vg-line text-center text-xs font-semibold text-vg-ink-muted">
            Waiting for host to deal Round 1…
          </div>
        )}
      </div>
    </motion.div>
  );
}
