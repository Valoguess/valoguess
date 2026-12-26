"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ChevronDown,
  Copy,
  Crown,
  Disc3,
  Eye,
  EyeOff,
  Hash,
  Link2,
  Loader2,
  Play,
  SlidersHorizontal,
  UserPlus,
  X,
} from "lucide-react";
import { Party, PartyMember } from "@/types/party";
import { useAuthStore } from "@/store/authStore";
import {
  DefaultThirdWheelSettings,
  ThirdWheelClueSource,
  ThirdWheelScoringMode,
  ThirdWheelSettings,
} from "@/types/thirdWheel";
import { createThirdWheelGame } from "@/socket/emitter";
import { cn } from "@/lib/utils";
import { getPlayerBanner } from "@/consts";
import { toast } from "sonner";

interface ThirdWheelLobbyTrayProps {
  party: Party | null;
  myId?: string;
  isHost: boolean;
  showPartyCode: boolean;
  onToggleRevealCode: () => void;
  onCopyCode: () => void;
  onCopyLink: () => void;
  copied: boolean;
  onOpenJoinDialog: () => void;
  onOpenInviteDialog: () => void;
  onKickPlayer: (playerId: string) => void;
  isCreatingOrJoining: boolean;
}

const ROUND_OPTIONS: (1 | 3 | 6)[] = [1, 3, 6];
const CLUE_SOURCE_OPTIONS: { id: ThirdWheelClueSource; label: string }[] = [
  { id: "HYBRID", label: "Hybrid" },
  { id: "PRESET_ONLY", label: "Presets" },
  { id: "CUSTOM_ONLY", label: "Custom" },
];
const SCORING_OPTIONS: {
  id: ThirdWheelScoringMode;
  label: string;
  helper: string;
}[] = [
  {
    id: "STUMP",
    label: "Stump",
    helper: "Third Wheel scores for surviving clues and stumping players.",
  },
  {
    id: "SPLIT",
    label: "Split",
    helper: "Third Wheel scores +3 only if exactly one guesser gets it right.",
  },
];
const BOARD_OPTIONS: (15 | 20 | 30)[] = [15, 20, 30];
const CLUES_PER_ROUND_OPTIONS = [3, 4, 5, 6];
const GUESSES_PER_ROUND_OPTIONS = [1, 2, 3];
const CUSTOM_CAP_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: -1, label: "Unlimited" },
];
const TIMER_OPTIONS: { value: number; label: string }[] = [
  { value: -1, label: "Off" },
  { value: 30, label: "30s" },
  { value: 45, label: "45s" },
  { value: 60, label: "60s" },
];

export function ThirdWheelLobbyTray({
  party,
  myId,
  isHost,
  showPartyCode,
  onToggleRevealCode,
  onCopyCode,
  onCopyLink,
  copied,
  onOpenJoinDialog,
  onOpenInviteDialog,
  onKickPlayer,
  isCreatingOrJoining,
}: ThirdWheelLobbyTrayProps) {
  const { user } = useAuthStore();
  const [settings, setSettings] = useState<ThirdWheelSettings>(
    DefaultThirdWheelSettings,
  );
  const [showMore, setShowMore] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);

  const members = party?.members ?? [];
  const displayMembers: PartyMember[] =
    members.length > 0
      ? members
      : user
        ? [
            {
              id: user.id,
              name: user.name || "AGENT",
              banner: user.banner ?? undefined,
              tagline: user.tagline ?? undefined,
              image: user.image ?? undefined,
            },
          ]
        : [];

  const canLaunch = isHost && members.length === 3;
  const scoringMeta =
    SCORING_OPTIONS.find((item) => item.id === settings.scoringMode) ??
    SCORING_OPTIONS[0]!;

  const updateSetting = <K extends keyof ThirdWheelSettings>(
    key: K,
    value: ThirdWheelSettings[K],
  ) => {
    if (!isHost) return;
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleDeal = () => {
    if (!canLaunch) {
      if (!isHost) {
        toast.info("Only the host can start Third Wheel.");
      } else if (members.length < 3) {
        toast.error("Third Wheel needs exactly 3 players at the table.");
      } else {
        toast.error("Third Wheel is capped at 3 players. Remove extra seats first.");
      }
      return;
    }
    setIsLaunching(true);
    createThirdWheelGame(settings);
    setTimeout(() => setIsLaunching(false), 3000);
  };

  const seats = [0, 1, 2];

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 py-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink leading-tight">
              Third Wheel
            </h1>
            <span className="font-mono text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-vg-brass text-[#1D1E20]">
              Beta
            </span>
          </div>
          <p className="text-sm text-vg-ink-muted mt-0.5 max-w-[60ch]">
            One player picks the secret agent and drops preset or custom clues. The other two race to crack it first.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1 rounded-full bg-vg-brass/18 border border-vg-brass/45 text-vg-ink text-xs font-display font-extrabold shrink-0">
          <Disc3 className="h-3.5 w-3.5 text-vg-brass" />
          <span>3-Player Rotating</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {seats.map((seatIndex) => {
          const member = displayMembers[seatIndex];
          const isMe = member?.id === myId;
          const isLeader = party ? member?.id === party.leaderId : seatIndex === 0;
          const bannerObj = member
            ? getPlayerBanner(member.banner)
            : undefined;
          const bannerSrc = bannerObj?.widePath || bannerObj?.cardPath;
          const avatarSrc =
            member?.image ||
            (isMe ? user?.image : undefined) ||
            bannerObj?.cardPath;

          if (!member) {
            return (
              <div
                key={`empty-${seatIndex}`}
                className="tile-well rounded-2xl border-2 border-dashed border-vg-line-strong/70 p-4 flex flex-col items-center justify-center text-center min-h-[196px] gap-3"
              >
                <div className="h-11 w-11 rounded-full bg-vg-surface border border-vg-line flex items-center justify-center text-vg-ink-muted">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-sm font-black text-vg-ink">
                    Seat {seatIndex + 1} open
                  </div>
                  <p className="text-xs text-vg-ink-muted mt-0.5">
                    Bring a third for 1v2 clues
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenInviteDialog}
                  className="token-btn-surface px-3 py-1.5 text-xs font-display font-bold cursor-pointer"
                >
                  Invite friend
                </button>
              </div>
            );
          }

          return (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: seatIndex * 0.04 }}
              className={cn(
                "card-standee relative overflow-hidden flex flex-col min-h-[196px]",
                isMe
                  ? "ring-2 ring-vg-accent"
                  : "ring-1 ring-vg-card-border",
              )}
            >
              <div className="relative h-24 w-full overflow-hidden bg-vg-well shrink-0">
                {bannerSrc && (
                  <img
                    src={bannerSrc}
                    alt=""
                    className="h-full w-full object-cover object-center opacity-85"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-vg-card-frame via-vg-card-frame/25 to-transparent" />

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  {isMe && (
                    <span className="px-2 py-0.5 rounded-md bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase tracking-wide">
                      You
                    </span>
                  )}
                  {isLeader && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-black uppercase tracking-wide">
                      <Crown className="h-2.5 w-2.5" />
                      Host
                    </span>
                  )}
                </div>

                {isHost && !isMe && party && (
                  <button
                    type="button"
                    onClick={() => onKickPlayer(member.id)}
                    className="absolute top-2.5 right-2.5 h-7 w-7 rounded-lg bg-vg-surface/90 border border-vg-line flex items-center justify-center text-vg-ink-muted hover:text-[#FAF7F0] hover:bg-vg-accent hover:border-vg-accent transition cursor-pointer"
                    aria-label={`Remove ${member.name}`}
                    title={`Remove ${member.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="px-3.5 pb-3.5 pt-2 flex flex-col justify-between flex-1 gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-10 w-10 rounded-xl overflow-hidden bg-vg-well border border-vg-line shrink-0">
                    {avatarSrc && (
                      <img
                        src={avatarSrc}
                        alt={member.name}
                        className="h-full w-full object-cover object-top"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-black text-vg-card-ink truncate">
                      {member.name}
                    </div>
                    <div className="text-[11px] font-medium text-vg-card-muted">
                      Seat {seatIndex + 1} · Ready
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-vg-card-border">
                  <span className="text-[11px] font-semibold text-vg-mint">
                    Seated
                  </span>
                  <span className="text-[11px] font-mono text-vg-card-muted tabular-nums">
                    1× Third Wheel
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-4">
        <div className="board-tray p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between border-b border-vg-line pb-2.5">
            <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
              Table rules
            </h2>
            <span className="text-xs font-medium text-vg-ink-muted">
              {isHost ? "Host controls" : "Read-only"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-vg-ink-soft">
                Rounds
              </span>
              <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                {ROUND_OPTIONS.map((value) => {
                  const active = settings.rounds === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={!isHost}
                      onClick={() => updateSetting("rounds", value)}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-xs font-mono font-bold tabular-nums transition",
                        isHost ? "cursor-pointer" : "cursor-not-allowed",
                        active
                          ? "bg-vg-ink text-vg-canvas"
                          : "text-vg-ink-muted hover:text-vg-ink",
                      )}
                    >
                      {value}R
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-vg-ink-soft">
                Clue deck
              </span>
              <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                {CLUE_SOURCE_OPTIONS.map((option) => {
                  const active = settings.clueSource === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={!isHost}
                      onClick={() => updateSetting("clueSource", option.id)}
                      className={cn(
                        "flex-1 py-1.5 px-1 rounded-lg text-xs font-display font-bold transition whitespace-nowrap",
                        isHost ? "cursor-pointer" : "cursor-not-allowed",
                        active
                          ? "bg-vg-ink text-vg-canvas"
                          : "text-vg-ink-muted hover:text-vg-ink",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-vg-ink-soft">
              Scoring mode
            </span>
            <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
              {SCORING_OPTIONS.map((option) => {
                const active = settings.scoringMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!isHost}
                    onClick={() => updateSetting("scoringMode", option.id)}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-xs font-display font-extrabold transition",
                      isHost ? "cursor-pointer" : "cursor-not-allowed",
                      active
                        ? "bg-vg-brass text-[#1D1E20]"
                        : "text-vg-ink-muted hover:text-vg-ink",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-vg-ink-muted">{scoringMeta.helper}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            className="flex items-center justify-between px-3 py-2 rounded-xl border border-vg-line bg-vg-surface-alt/40 hover:bg-vg-surface-alt text-xs font-display font-bold text-vg-ink transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-vg-ink-muted" />
              <span>More table rules</span>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-vg-ink-muted transition-transform",
                showMore && "rotate-180",
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {showMore && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-vg-ink-soft">
                      Board size
                    </span>
                    <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                      {BOARD_OPTIONS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          disabled={!isHost}
                          onClick={() => updateSetting("boardSize", value)}
                          className={cn(
                            "flex-1 py-1 rounded-lg text-xs font-mono font-bold tabular-nums transition",
                            isHost ? "cursor-pointer" : "cursor-not-allowed",
                            settings.boardSize === value
                              ? "bg-vg-ink text-vg-canvas"
                              : "text-vg-ink-muted hover:text-vg-ink",
                          )}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-vg-ink-soft">
                      Clues per round
                    </span>
                    <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                      {CLUES_PER_ROUND_OPTIONS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          disabled={!isHost}
                          onClick={() => updateSetting("cluesPerRound", value)}
                          className={cn(
                            "flex-1 py-1 rounded-lg text-xs font-mono font-bold tabular-nums transition",
                            isHost ? "cursor-pointer" : "cursor-not-allowed",
                            settings.cluesPerRound === value
                              ? "bg-vg-ink text-vg-canvas"
                              : "text-vg-ink-muted hover:text-vg-ink",
                          )}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-vg-ink-soft">
                      Guesses per round
                    </span>
                    <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                      {GUESSES_PER_ROUND_OPTIONS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          disabled={!isHost}
                          onClick={() => updateSetting("guessesPerRound", value)}
                          className={cn(
                            "flex-1 py-1 rounded-lg text-xs font-mono font-bold tabular-nums transition",
                            isHost ? "cursor-pointer" : "cursor-not-allowed",
                            settings.guessesPerRound === value
                              ? "bg-vg-ink text-vg-canvas"
                              : "text-vg-ink-muted hover:text-vg-ink",
                          )}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-vg-ink-soft">
                      Step timer
                    </span>
                    <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                      {TIMER_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          disabled={!isHost}
                          onClick={() => updateSetting("turnTimeSec", option.value)}
                          className={cn(
                            "flex-1 py-1 rounded-lg text-xs font-mono font-bold tabular-nums transition",
                            isHost ? "cursor-pointer" : "cursor-not-allowed",
                            settings.turnTimeSec === option.value
                              ? "bg-vg-ink text-vg-canvas"
                              : "text-vg-ink-muted hover:text-vg-ink",
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {settings.clueSource === "HYBRID" && (
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <span className="text-xs font-semibold text-vg-ink-soft">
                        Custom clues allowed per round
                      </span>
                      <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                        {CUSTOM_CAP_OPTIONS.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            disabled={!isHost}
                            onClick={() =>
                              updateSetting("maxCustomClues", option.value)
                            }
                            className={cn(
                              "flex-1 py-1 rounded-lg text-xs font-display font-bold transition whitespace-nowrap",
                              isHost ? "cursor-pointer" : "cursor-not-allowed",
                              settings.maxCustomClues === option.value
                                ? "bg-vg-ink text-vg-canvas"
                                : "text-vg-ink-muted hover:text-vg-ink",
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="board-tray p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-vg-line pb-2.5">
              <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
                Room invite
              </h2>
              <span className="text-xs font-mono font-bold text-vg-ink-muted tabular-nums">
                {members.length || 1}/3 seated
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-vg-well border border-vg-line">
              <span className="text-xs font-medium text-vg-ink-muted">
                Room code
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold tracking-widest text-vg-ink">
                  {showPartyCode && party?.id ? `#${party.id}` : "••••••"}
                </span>
                <button
                  type="button"
                  onClick={onToggleRevealCode}
                  className="text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
                  aria-label={showPartyCode ? "Hide code" : "Reveal code"}
                >
                  {showPartyCode ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={isCreatingOrJoining}
              onClick={onCopyLink}
              className="w-full py-2.5 px-3 token-btn-surface text-xs font-display font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-vg-mint" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied!" : "Copy invite link"}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isCreatingOrJoining}
                onClick={onCopyCode}
                className="py-2 px-2.5 token-btn-surface text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5 shrink-0" />
                <span>Copy code</span>
              </button>
              <button
                type="button"
                disabled={isCreatingOrJoining}
                onClick={onOpenJoinDialog}
                className="py-2 px-2.5 token-btn-surface text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Hash className="h-3.5 w-3.5 shrink-0" />
                <span>Join code</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!canLaunch || isLaunching}
            onClick={handleDeal}
            className={cn(
              "w-full py-3 px-4 text-sm font-display font-black tracking-tight inline-flex items-center justify-center gap-2 transition",
              canLaunch
                ? "token-btn-red cursor-pointer"
                : "rounded-xl bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
            )}
          >
            {isLaunching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            <span>
              {canLaunch
                ? "Deal Third Wheel"
                : !isHost
                  ? "Host starts match"
                  : members.length < 3
                    ? `Need ${3 - members.length} more player${3 - members.length === 1 ? "" : "s"}`
                    : `Remove ${members.length - 3} extra player${members.length - 3 === 1 ? "" : "s"}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
