"use client";

import {
  Crown,
  X,
  Copy,
  Check,
  Hash,
  Eye,
  EyeOff,
  Link2,
  UserPlus,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AgentPortrait } from "@/components/AgentPortrait";

interface PlayerPodiumCardProps {
  isVacant?: boolean;
  isMe?: boolean;
  isHost?: boolean;
  name?: string;
  role?: "LEADER" | "CHALLENGER" | "MEMBER" | "HOST" | "PLAYER";
  subtitle?: string;
  tagline?: string;
  bannerPath?: string;
  bannerCardPath?: string;
  avatarUrl?: string | null;
  canKick?: boolean;
  onKick?: () => void;
  onOpenInvite?: () => void;
  onCopyCode?: () => void;
  onCopyLink?: () => void;
  copied?: boolean;
  onOpenJoinDialog?: () => void;
  partyCode?: string;
  showPartyCode?: boolean;
  onToggleRevealCode?: () => void;
  isCreatingOrJoining?: boolean;
}

export function PlayerPodiumCard({
  isVacant = false,
  isMe = false,
  isHost = false,
  name = "AGENT",
  role = "PLAYER",
  subtitle = "Player",
  tagline,
  bannerPath,
  bannerCardPath,
  avatarUrl,
  canKick = false,
  onKick,
  onOpenInvite,
  onCopyCode,
  onCopyLink,
  copied = false,
  onOpenJoinDialog,
  partyCode,
  showPartyCode = false,
  onToggleRevealCode,
  isCreatingOrJoining = false,
}: PlayerPodiumCardProps) {
  if (isVacant) {
    return (
      <div className="w-full max-w-md sm:max-w-[290px] sm:flex-1 sm:h-full sm:min-h-[340px] sm:max-h-[460px] flex flex-col justify-between border-2 border-dashed border-vg-line-strong bg-vg-surface/45 rounded-2xl p-4 sm:p-5 transition-all sm:rotate-[1.2deg] hover:rotate-0">
        <div className="w-full flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold text-vg-ink-muted">
            Player 2 seat
          </span>
          <span className="text-[11px] font-mono font-semibold text-vg-ink-soft bg-vg-canvas border border-vg-line px-2 py-0.5 rounded-md">
            OPEN
          </span>
        </div>

        <div className="flex flex-col items-center text-center my-auto py-3">
          <div className="h-12 w-12 rounded-xl border border-vg-line-strong bg-vg-surface flex items-center justify-center text-vg-accent mb-3 shadow-[0_2px_0_var(--vg-edge)]">
            <Link2 className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
            Invite your rival
          </span>
          <p className="text-xs text-vg-ink-muted font-body mt-1 max-w-[210px] leading-relaxed">
            Share a private link or code on Discord. No sign-up or friend request needed.
          </p>
        </div>

        <div className="w-full flex flex-col gap-2 pt-2 shrink-0">
          <div className="flex items-center justify-between px-3 py-2 bg-vg-well/70 border border-vg-line rounded-lg text-xs">
            <span className="text-vg-ink-muted font-semibold">
              Room code
            </span>
            <div className="flex items-center gap-2 font-mono font-bold text-vg-ink">
              {isCreatingOrJoining && !partyCode ? (
                <span className="flex items-center gap-1.5 text-vg-accent">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Wait…</span>
                </span>
              ) : (
                <span className="tracking-widest">
                  {showPartyCode && partyCode ? partyCode.toUpperCase() : "••••••"}
                </span>
              )}
              {onToggleRevealCode && (
                <button
                  type="button"
                  onClick={onToggleRevealCode}
                  disabled={isCreatingOrJoining}
                  className="text-vg-ink-soft hover:text-vg-accent p-1.5 transition cursor-pointer disabled:opacity-40"
                  title={showPartyCode ? "Hide party code" : "Show party code"}
                  aria-label={showPartyCode ? "Hide party code" : "Show party code"}
                >
                  {showPartyCode ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>

          {onCopyLink && (
            <button
              type="button"
              onClick={onCopyLink}
              disabled={isCreatingOrJoining}
              className="w-full min-h-[40px] sm:min-h-0 py-2.5 px-3 token-btn-red hover:bg-vg-accent-hover font-body font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 active:translate-y-0.5 disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Invite link copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Copy invite link</span>
                </>
              )}
            </button>
          )}

          <div className="grid grid-cols-2 gap-2 w-full">
            {onCopyCode && (
              <button
                type="button"
                onClick={onCopyCode}
                disabled={isCreatingOrJoining}
                className="w-full min-h-[40px] sm:min-h-0 py-2 px-2 token-btn-surface hover:bg-vg-surface font-body font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 active:translate-y-0.5 disabled:opacity-50"
              >
                <Copy className="h-3.5 w-3.5 text-vg-ink-muted" />
                <span className="truncate">Copy code</span>
              </button>
            )}

            {onOpenJoinDialog && (
              <button
                type="button"
                onClick={onOpenJoinDialog}
                className="w-full min-h-[40px] sm:min-h-0 py-2 px-2 token-btn-surface hover:bg-vg-surface font-body font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 active:translate-y-0.5"
              >
                <Hash className="h-3.5 w-3.5 text-vg-accent" />
                <span className="truncate">Join code</span>
              </button>
            )}
          </div>

          {onOpenInvite && (
            <button
              type="button"
              onClick={onOpenInvite}
              className="w-full py-1.5 text-xs font-medium text-vg-ink-muted hover:text-vg-ink transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Or invite a friend</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const isLeader = isHost || role === "LEADER" || role === "HOST";

  return (
    <div
      className={cn(
        "group relative flex flex-row items-center gap-3 w-full max-w-md sm:flex-col sm:items-stretch sm:gap-0 sm:flex-1 sm:h-full sm:min-h-[340px] sm:max-h-[460px] sm:max-w-[290px] card-standee p-2.5 transition-all duration-200 hover:-translate-y-1 hover:rotate-0",
        isMe
          ? "sm:-rotate-[1.4deg] ring-2 ring-vg-accent ring-offset-2 ring-offset-vg-canvas"
          : "sm:rotate-[1.4deg]",
      )}
    >
      <div className="relative w-20 h-20 shrink-0 sm:w-full sm:h-auto sm:flex-1 rounded-[10px] overflow-hidden bg-[#1D1E20]">
        {bannerPath && (
          <AgentPortrait
            src={bannerPath}
            alt={name}
            sizes="290px"
            className="hidden sm:block object-cover object-top scale-[1.02] group-hover:scale-105 transition-transform duration-500 ease-out"
            priority
          />
        )}
        {(avatarUrl || bannerCardPath || bannerPath) && (
          <img
            src={avatarUrl || bannerCardPath || bannerPath}
            alt={name}
            className="sm:hidden h-full w-full object-cover object-top"
          />
        )}

        <div className="hidden sm:flex absolute top-2.5 left-2.5 right-2.5 items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "px-2.5 py-1 rounded-md text-[11px] font-display font-black uppercase tracking-wider shadow-sm",
                isMe
                  ? "bg-[#E8454E] text-[#FAF7F0]"
                  : "bg-[#147555] text-[#FAF7F0]",
              )}
            >
              {isMe ? "You" : "Rival"}
            </span>
            {isLeader && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[11px] font-display font-black uppercase tracking-wide shadow-sm">
                <Crown className="h-3 w-3" />
                Host
              </span>
            )}
          </div>

          {canKick && onKick && (
            <button
              type="button"
              onClick={onKick}
              className="p-1.5 rounded-md bg-[#1D1E20]/85 text-[#F3EFE6] hover:bg-[#E8454E] hover:text-white transition cursor-pointer"
              title="Kick player"
              aria-label="Kick player"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5 sm:flex-none sm:flex-row sm:items-end sm:gap-2 sm:pt-3 sm:pb-1 sm:px-1.5 text-vg-card-ink">
        <div className="flex sm:hidden items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-display font-black uppercase tracking-wider",
                isMe
                  ? "bg-[#E8454E] text-[#FAF7F0]"
                  : "bg-[#147555] text-[#FAF7F0]",
              )}
            >
              {isMe ? "You" : "Rival"}
            </span>
            {isLeader && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-black uppercase tracking-wide">
                <Crown className="h-3 w-3" />
                Host
              </span>
            )}
          </div>

          {canKick && onKick && (
            <button
              type="button"
              onClick={onKick}
              className="p-1.5 rounded-md bg-vg-surface border border-vg-line text-vg-ink-soft hover:bg-[#E8454E] hover:border-[#E8454E] hover:text-white transition cursor-pointer shrink-0"
              title="Kick player"
              aria-label="Kick player"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="min-w-0 flex items-end justify-between gap-2 sm:flex sm:items-center sm:gap-2.5 sm:flex-1">
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt={name}
              className="hidden sm:block h-9 w-9 rounded-lg object-cover border border-vg-card-border shrink-0 bg-vg-well"
            />
          )}
          <div className="min-w-0 flex-1">
            {tagline ? (
              <span className="inline-flex mb-0.5 sm:mb-1 px-2 py-0.5 rounded-full bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-extrabold uppercase tracking-wider truncate max-w-full">
                {tagline}
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-vg-card-muted block leading-tight">
                {subtitle}
              </span>
            )}
            <h3 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-card-ink truncate leading-tight">
              {name}
            </h3>
          </div>
          <span className="inline-flex sm:hidden items-center gap-1 px-2 py-0.5 rounded-full bg-vg-mint-bg text-vg-mint text-[10px] font-bold shrink-0 mb-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-vg-mint" />
            Ready
          </span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-vg-mint-bg text-vg-mint text-[11px] font-bold shrink-0 mb-0.5">
          <span className="h-1.5 w-1.5 rounded-full bg-vg-mint" />
          Ready
        </span>
      </div>
    </div>
  );
}
