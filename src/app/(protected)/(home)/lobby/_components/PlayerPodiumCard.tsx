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
  name?: string;
  role?: "LEADER" | "CHALLENGER" | "MEMBER" | "HOST" | "PLAYER";
  subtitle?: string;
  bannerPath?: string;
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
  name = "AGENT",
  role = "PLAYER",
  subtitle = "Player",
  bannerPath,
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
      <div className="flex flex-col justify-between flex-1 h-full min-h-[340px] max-h-[470px] max-w-[300px] w-full border-2 border-dashed border-[#0F1923]/30 bg-white/85 rounded-xs p-4 sm:p-5 transition-all">
        <div className="w-full flex items-center justify-between shrink-0">
          <span className="text-xs font-display font-bold text-[#4F6070] uppercase tracking-widest">
            Player 2 Slot
          </span>
          <span className="text-xs font-mono font-bold text-[#0F1923] bg-[#ECE8E1] border border-[#0F1923]/15 px-2 py-0.5 rounded-xs">
            OPEN
          </span>
        </div>

        <div className="flex flex-col items-center text-center my-auto py-3">
          <div className="h-12 w-12 rounded-xs border-2 border-[#0F1923]/15 bg-[#ECE8E1] flex items-center justify-center text-[#FF4655] mb-3">
            <Link2 className="h-5 w-5" />
          </div>
          <span className="font-valorant text-base font-extrabold tracking-wider text-[#0F1923] uppercase">
            Invite Your Rival
          </span>
          <p className="text-xs text-[#4F6070] font-body mt-1.5 max-w-[220px] leading-relaxed">
            Copy a private link or code and drop it in Discord. No friend request needed.
          </p>
        </div>

        <div className="w-full flex flex-col gap-2 pt-2 shrink-0">
          <div className="flex items-center justify-between px-3 py-2 bg-[#ECE8E1] border border-[#0F1923]/20 rounded-xs text-xs">
            <span className="text-[#4F6070] font-display font-bold uppercase tracking-wider">
              Code
            </span>
            <div className="flex items-center gap-2 font-mono font-bold text-[#0F1923]">
              {isCreatingOrJoining && !partyCode ? (
                <span className="flex items-center gap-1.5 text-[#FF4655]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Creating...</span>
                </span>
              ) : (
                <span className="tracking-widest">
                  {showPartyCode && partyCode ? `#${partyCode.toUpperCase()}` : "••••••"}
                </span>
              )}
              {onToggleRevealCode && (
                <button
                  type="button"
                  onClick={onToggleRevealCode}
                  disabled={isCreatingOrJoining}
                  className="text-[#324150] hover:text-[#FF4655] p-0.5 transition cursor-pointer disabled:opacity-40"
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
              className="w-full py-2.5 px-3 bg-[#FF4655] hover:bg-[#e03847] text-white font-display font-bold text-xs tracking-widest uppercase rounded-xs transition cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Copy Invite Link</span>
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
                className="w-full py-2 px-2 bg-[#0F1923] hover:bg-[#1B2733] text-white font-display font-bold text-xs uppercase tracking-wider rounded-xs transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98] disabled:opacity-50"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="truncate">Copy Code</span>
              </button>
            )}

            {onOpenJoinDialog && (
              <button
                type="button"
                onClick={onOpenJoinDialog}
                className="w-full py-2 px-2 bg-white hover:bg-[#ECE8E1] border-2 border-[#0F1923] text-[#0F1923] font-display font-bold text-xs uppercase tracking-wider rounded-xs transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <Hash className="h-3.5 w-3.5 text-[#FF4655]" />
                <span className="truncate">Join Code</span>
              </button>
            )}
          </div>

          {onOpenInvite && (
            <button
              type="button"
              onClick={onOpenInvite}
              className="w-full py-1.5 text-xs font-display font-bold uppercase tracking-wider text-[#4F6070] hover:text-[#0F1923] transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Or invite a friend</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const isLeader = role === "LEADER" || role === "HOST";

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between flex-1 h-full min-h-[340px] max-h-[470px] max-w-[300px] w-full border-2 bg-[#0F1923] rounded-xs p-4 overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 clip-notch-tr",
        isLeader ? "border-[#FF4655]" : "border-[#0F1923]",
      )}
    >
      {bannerPath && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <AgentPortrait
            src={bannerPath}
            alt={name}
            sizes="(max-width: 640px) 180px, 300px"
            className="object-cover object-top scale-[1.02] group-hover:scale-105 transition-transform duration-500 ease-out"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1923] via-[#0F1923]/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0F1923] via-[#0F1923]/90 to-transparent" />
        </div>
      )}

      <div className="w-full flex items-center justify-between z-10 shrink-0">
        <div
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-xs font-display text-xs font-bold uppercase tracking-widest",
            isLeader
              ? "bg-[#FF4655] text-white"
              : "bg-[#3CF2C4] text-[#0F1923]",
          )}
        >
          {isLeader && <Crown className="h-3 w-3" />}
          <span>{isLeader ? "Host" : "Rival"}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-xs bg-[#0F1923]/90 border border-[#ECE8E1]/20 text-xs font-display font-bold uppercase text-[#3CF2C4]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3CF2C4]" />
            <span>Ready</span>
          </div>

          {canKick && onKick && (
            <button
              type="button"
              onClick={onKick}
              className="p-1.5 rounded-xs bg-[#0F1923]/90 text-[#ECE8E1]/75 hover:text-white hover:bg-[#FF4655] border border-[#ECE8E1]/20 transition cursor-pointer"
              title="Kick player"
              aria-label="Kick player"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="w-full z-10 pt-4 shrink-0 text-left">
        <span
          className={cn(
            "text-xs font-display font-bold uppercase tracking-widest block mb-0.5",
            isLeader ? "text-[#FF4655]" : "text-[#3CF2C4]",
          )}
        >
          {subtitle}
        </span>
        <h3 className="font-valorant text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[#ECE8E1] truncate">
          {name}
        </h3>
      </div>
    </div>
  );
}
