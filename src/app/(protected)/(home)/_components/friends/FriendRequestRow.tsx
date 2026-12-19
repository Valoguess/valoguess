"use client";

import Image from "next/image";
import { Check, X } from "lucide-react";
import { FriendRequest } from "@/types/friends";

interface IncomingRequestRowProps {
  request: FriendRequest;
  onAccept: (requestId: string) => void;
  onDecline: (requestId: string) => void;
}

export function IncomingRequestRow({
  request,
  onAccept,
  onDecline,
}: IncomingRequestRowProps) {
  const cleanUsername = request.username ? request.username.replace(/^@/, "") : "";

  return (
    <div className="flex items-center justify-between p-2 rounded-sm bg-vg-canvas/60 hover:bg-vg-surface-alt border border-vg-line transition">
      <div className="flex items-center gap-2 min-w-0">
        <div className="relative h-7 w-7 rounded-full overflow-hidden border border-vg-line shrink-0">
          <Image
            src={request.avatar}
            alt={request.name}
            fill
            className="object-cover object-top"
          />
        </div>
        <div className="flex flex-col text-left min-w-0">
          <span className="font-display text-xs font-bold text-vg-ink tracking-wide truncate max-w-[100px] uppercase">
            {request.name}
          </span>
          {cleanUsername && (
            <span className="text-xs text-[#FF4655] font-mono truncate">
              @{cleanUsername}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onAccept(request.id)}
          className="h-6 w-6 rounded-sm bg-vg-mint-bg hover:bg-vg-mint/25 border border-vg-mint/40 text-vg-mint flex items-center justify-center transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
          title="Accept Friend Request"
          aria-label="Accept friend request"
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>
        <button
          onClick={() => onDecline(request.id)}
          className="h-6 w-6 rounded-sm bg-[#FF4655]/15 hover:bg-[#FF4655]/25 border border-[#FF4655]/40 text-[#FF4655] flex items-center justify-center transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
          title="Decline Friend Request"
          aria-label="Decline friend request"
        >
          <X className="h-3.5 w-3.5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}

interface OutgoingRequestRowProps {
  request: FriendRequest;
  onCancel: (requestId: string) => void;
}

export function OutgoingRequestRow({
  request,
  onCancel,
}: OutgoingRequestRowProps) {
  return (
    <div className="flex items-center justify-between p-2 rounded-sm bg-vg-canvas/60 border border-vg-line transition">
      <div className="flex items-center gap-2 min-w-0">
        <div className="relative h-7 w-7 rounded-full overflow-hidden border border-vg-line shrink-0 opacity-85">
          <Image
            src={request.avatar}
            alt={request.name}
            fill
            className="object-cover object-top"
          />
        </div>
        <div className="flex flex-col text-left min-w-0">
          <span className="font-display text-xs font-bold text-vg-ink tracking-wide truncate max-w-[110px] uppercase">
            {request.name}
          </span>
          <span className="text-xs text-amber-700 dark:text-amber-400 font-mono">
            Pending...
          </span>
        </div>
      </div>

      <button
        onClick={() => onCancel(request.id)}
        className="text-vg-ink-muted hover:text-[#FF4655] p-1 rounded-sm transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
        title="Cancel Request"
        aria-label="Cancel outgoing friend request"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
