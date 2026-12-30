"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Hash,
  Link2,
  Loader2,
  Play,
  Timer,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Party, PartyMember } from "@/types/party";
import { useAuthStore } from "@/store/authStore";
import {
  CalloutsWordCategory,
  DefaultCalloutsSettings,
} from "@/types/callouts";
import { createCalloutsGame } from "@/socket/emitter";
import { cn } from "@/lib/utils";
import { getPlayerBanner } from "@/consts";
import { toast } from "sonner";

const CATEGORY_OPTIONS: {
  id: CalloutsWordCategory;
  label: string;
}[] = [
  { id: "AGENTS", label: "Agents" },
  { id: "MAPS", label: "Maps" },
  { id: "WEAPONS", label: "Weapons" },
  { id: "ABILITIES", label: "Abilities" },
  { id: "TERMS", label: "Terms" },
  { id: "VCT", label: "VCT" },
];

const TIMER_OPTIONS = [
  { value: -1, label: "Off" },
  { value: 60, label: "60s" },
  { value: 90, label: "90s" },
  { value: 120, label: "120s" },
];

interface CalloutsLobbyTrayProps {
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

export function CalloutsLobbyTray({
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
}: CalloutsLobbyTrayProps) {
  const { user } = useAuthStore();
  const [categories, setCategories] = useState<CalloutsWordCategory[]>(
    DefaultCalloutsSettings.categories,
  );
  const [turnTimeSec, setTurnTimeSec] = useState<number>(-1);
  const [isOpening, setIsOpening] = useState(false);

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
  const memberCount = displayMembers.length || 1;
  const canLaunch = isHost && members.length >= 4 && members.length <= 10;

  const toggleCategory = (cat: CalloutsWordCategory) => {
    if (!isHost) return;
    setCategories((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== cat);
      }
      return [...prev, cat];
    });
  };

  const handleOpenCallouts = () => {
    if (!canLaunch) {
      if (!isHost) {
        toast.info("Only the host can open the Callouts table.");
      } else {
        toast.error("Callouts needs at least 4 players in the room.");
      }
      return;
    }
    setIsOpening(true);
    createCalloutsGame({ categories, turnTimeSec });
    setTimeout(() => setIsOpening(false), 3000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 py-2">
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4">
        <div className="board-tray p-4 sm:p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-vg-line pb-2.5">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-vg-accent" />
              <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
                Seated players
              </h2>
            </div>
            <span className="text-xs font-mono font-bold text-vg-ink-muted tabular-nums">
              {memberCount}/10
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {displayMembers.length > 0 ? (
              displayMembers.map((member) => {
                const isMe = member.id === myId || (!party && member.id === user?.id);
                const isLeader = party ? member.id === party.leaderId : isMe;
                return (
                  <div
                    key={member.id}
                    className={cn(
                      "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border bg-vg-canvas/80",
                      isMe ? "border-vg-accent" : "border-vg-line",
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative h-9 w-9 rounded-full overflow-hidden bg-vg-card-frame border border-vg-card-border shrink-0">
                        <img
                          src={
                            member.image ||
                            (isMe ? user?.image : undefined) ||
                            getPlayerBanner(member.banner).cardPath
                          }
                          alt={member.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-semibold text-vg-ink truncate block leading-tight">
                          {member.name}
                        </span>
                        <span className="text-[11px] font-medium text-vg-ink-muted flex items-center gap-1 truncate">
                          {isMe && <span className="text-vg-accent font-bold">You</span>}
                          {isMe && isLeader && <span>·</span>}
                          {isLeader && (
                            <span className="inline-flex items-center gap-0.5 text-vg-brass font-bold">
                              <Crown className="h-3 w-3" />
                              Host
                            </span>
                          )}
                          {!isMe && !isLeader && "Ready"}
                        </span>
                        {member.tagline && (
                          <span
                            className="block text-[10px] font-display font-bold uppercase tracking-[0.08em] text-vg-ink-muted truncate mt-0.5"
                            title={member.tagline}
                          >
                            {member.tagline}
                          </span>
                        )}
                      </div>
                    </div>

                    {isHost && !isMe && (
                      <button
                        type="button"
                        onClick={() => onKickPlayer(member.id)}
                        className="p-1.5 rounded-lg text-vg-ink-muted hover:text-vg-accent hover:bg-vg-accent/10 transition cursor-pointer"
                        title={`Remove ${member.name}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-6 text-center text-xs text-vg-ink-muted">
                Share the room link or code to seat 4–10 players.
              </div>
            )}
          </div>

          <div className="mt-auto pt-3 border-t border-vg-line flex flex-col gap-2">
            <div className="flex items-center justify-between px-3 py-2 bg-vg-well/70 border border-vg-line rounded-lg text-xs">
              <span className="text-vg-ink-muted font-semibold">Room code</span>
              <div className="flex items-center gap-2 font-mono font-bold text-vg-ink">
                {isCreatingOrJoining && !party?.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-vg-accent" />
                ) : (
                  <span className="tracking-widest">
                    {showPartyCode && party?.id
                      ? party.id.toUpperCase()
                      : "••••••"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onToggleRevealCode}
                  disabled={isCreatingOrJoining}
                  className="text-vg-ink-soft hover:text-vg-accent p-0.5 transition cursor-pointer"
                  title={showPartyCode ? "Hide party code" : "Show party code"}
                >
                  {showPartyCode ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onCopyLink}
                disabled={isCreatingOrJoining}
                className="w-full min-h-[40px] sm:min-h-0 py-2 px-3 token-btn-red hover:bg-vg-accent-hover text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {copied ? <Check className="h-3.5 w-3.5 shrink-0" /> : <Link2 className="h-3.5 w-3.5 shrink-0" />}
                <span>{copied ? "Invite link copied" : "Copy invite link"}</span>
              </button>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={onCopyCode}
                  disabled={isCreatingOrJoining}
                  title="Copy room code"
                  className="w-full min-h-[40px] sm:min-h-0 py-2 px-2.5 token-btn-surface hover:bg-vg-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Copy className="h-3.5 w-3.5 text-vg-ink-muted shrink-0" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenInviteDialog}
                  title="Invite a friend"
                  className="w-full min-h-[40px] sm:min-h-0 py-2 px-2.5 token-btn-surface hover:bg-vg-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5 text-vg-mint shrink-0" />
                  <span>Invite</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenJoinDialog}
                  title="Join with room code"
                  className="w-full min-h-[40px] sm:min-h-0 py-2 px-2.5 token-btn-surface hover:bg-vg-surface text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Hash className="h-3.5 w-3.5 text-vg-accent shrink-0" />
                  <span>Join</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="board-tray p-4 sm:p-5 flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
                Word packs
              </h2>
              <span className="text-[11px] font-medium text-vg-ink-muted">
                {isHost ? `${categories.length} selected` : "Host only"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const active = categories.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!isHost}
                    onClick={() => toggleCategory(opt.id)}
                    className={cn(
                      "px-3 py-2 rounded-xl border text-left transition flex items-center justify-between",
                      isHost ? "cursor-pointer" : "cursor-not-allowed opacity-70",
                      active
                        ? "border-vg-accent bg-vg-accent/12 text-vg-ink"
                        : "border-vg-line bg-vg-canvas/70 text-vg-ink-muted hover:text-vg-ink hover:border-vg-line-strong disabled:hover:text-vg-ink-muted disabled:hover:border-vg-line",
                    )}
                  >
                    <span className="text-xs font-bold">{opt.label}</span>
                    {active && (
                      <Check className="h-3.5 w-3.5 text-vg-accent shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-vg-line pt-3">
            <div className="flex items-center gap-1.5 mb-2">
              <Timer className="h-3.5 w-3.5 text-vg-brass" />
              <span className="font-display text-sm font-black tracking-tight text-vg-ink">
                Turn timer
              </span>
            </div>

            <div className="inline-flex w-full p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
              {TIMER_OPTIONS.map((opt) => {
                const active = turnTimeSec === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={!isHost}
                    onClick={() => isHost && setTurnTimeSec(opt.value)}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-xs font-display font-bold transition",
                      isHost ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                      active
                        ? "bg-vg-ink text-vg-canvas"
                        : "text-vg-ink-muted hover:text-vg-ink",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleOpenCallouts}
              disabled={!canLaunch || isOpening}
              className={cn(
                "w-full h-12 font-display text-base font-extrabold tracking-tight flex items-center justify-center gap-2 rounded-xl transition cursor-pointer",
                canLaunch
                  ? "token-btn-red hover:bg-vg-accent-hover active:translate-y-0.5"
                  : "bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
              )}
            >
              {isOpening ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Setting up table…</span>
                </>
              ) : (
                <>
                  <Play className={cn("h-4 w-4", canLaunch && "fill-current")} />
                  <span>
                    {!isHost
                      ? "Waiting for host"
                      : members.length < 4
                        ? `Need ${Math.max(1, 4 - memberCount)} more players`
                        : "Open Callouts Table"}
                  </span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-vg-ink-muted leading-snug">
              2 teams (Attack vs Defense) · 1 IGL gives one-word clues · Avoid the Spike.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
