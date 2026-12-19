"use client";

import { useState } from "react";
import Image from "next/image";
import { X, UserPlus, UserMinus, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Friend } from "@/types/friends";

interface FriendRowProps {
  friend: Friend;
  onSelectToRemove: (friend: Friend) => void;
  onInvite?: (friend: Friend) => void;
  isInvited?: boolean;
  onCancelInvite?: (friend: Friend) => void;
  hasIncomingInvite?: boolean;
  onAcceptIncomingInvite?: () => void;
  onDeclineIncomingInvite?: () => void;
}

export function FriendRow({
  friend,
  onSelectToRemove,
  onInvite,
  hasIncomingInvite = false,
  onAcceptIncomingInvite,
  onDeclineIncomingInvite,
}: FriendRowProps) {
  const isOffline = friend.status === "offline" && !hasIncomingInvite;
  const [justInvited, setJustInvited] = useState(false);

  const handleInviteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onInvite) return;
    onInvite(friend);
    setJustInvited(true);
    setTimeout(() => {
      setJustInvited(false);
    }, 1200);
  };

  return (
    <div
      className={cn(
        "flex items-center justify-between p-2 rounded-sm transition group",
        hasIncomingInvite
          ? "bg-vg-mint-bg border border-vg-mint/40"
          : isOffline
          ? "bg-vg-canvas/40 hover:bg-vg-surface-alt/70 border border-vg-line opacity-65 hover:opacity-85"
          : "bg-vg-canvas/60 hover:bg-vg-surface-alt border border-vg-line"
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className="relative h-7 w-7 rounded-full overflow-hidden border border-vg-line shrink-0"
          title={`${friend.name} (${friend.status})`}
        >
          <Image
            src={friend.avatar}
            alt={friend.name}
            fill
            className={cn(
              "object-cover object-top transition-all duration-200",
              isOffline && "grayscale opacity-50"
            )}
          />

          <div
            className={cn(
              "absolute bottom-0 right-0 h-2 w-2 rounded-full border border-vg-surface",
              friend.status === "online"
                ? "bg-mint"
                : friend.status === "ingame"
                ? "bg-amber-400"
                : "bg-zinc-600"
            )}
          />
        </div>

        <div className="flex flex-col text-left min-w-0">
          <span className="font-display text-xs font-bold text-vg-ink tracking-wide truncate max-w-[110px] uppercase">
            {friend.name}
          </span>
          <span
            className={cn(
              "text-xs font-mono font-medium tracking-wide",
              hasIncomingInvite
                ? "text-vg-mint flex items-center gap-1"
                : isOffline
                ? "text-vg-ink-muted"
                : "text-vg-mint"
            )}
          >
            {hasIncomingInvite ? (
              <>
                <span className="h-1.5 w-1.5 rounded-sm bg-vg-mint animate-ping" />
                INVITED YOU
              </>
            ) : isOffline ? (
              "Offline"
            ) : friend.status === "online" ? (
              `• ${friend.activity || "Online"}`
            ) : (
              `• ${friend.activity || "In Match"}`
            )}
          </span>
        </div>
      </div>

      {hasIncomingInvite ? (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAcceptIncomingInvite?.();
            }}
            className="h-6.5 w-6.5 rounded-sm bg-vg-mint-bg hover:bg-vg-mint/25 border border-vg-mint/50 text-vg-mint flex items-center justify-center transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
            title="Accept Invite (✓)"
            aria-label="Accept party invite"
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeclineIncomingInvite?.();
            }}
            className="h-6.5 w-6.5 rounded-sm bg-[#FF4655]/15 hover:bg-[#FF4655]/25 border border-[#FF4655]/50 text-[#FF4655] flex items-center justify-center transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
            title="Decline Invite (✕)"
            aria-label="Decline party invite"
          >
            <X className="h-3.5 w-3.5 stroke-[3]" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1 shrink-0">
          {!isOffline && onInvite && (
            <button
              onClick={handleInviteClick}
              className={cn(
                "p-1 rounded-sm transition cursor-pointer shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong",
                justInvited
                  ? "text-vg-mint bg-vg-mint-bg"
                  : "text-vg-ink-muted hover:text-[#FF4655] hover:bg-vg-surface"
              )}
              title="Invite to Party"
              aria-label="Invite friend to party"
            >
              {justInvited ? (
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              ) : (
                <UserPlus className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectToRemove(friend);
            }}
            className="p-1 rounded-sm text-vg-ink-muted/70 hover:text-[#FF4655] hover:bg-vg-surface opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#FF4655]/50"
            title={`Remove ${friend.name}`}
            aria-label={`Remove ${friend.name} from friends list`}
          >
            <UserMinus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
