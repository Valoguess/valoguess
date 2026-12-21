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
    <div className="flex items-center justify-between p-2 rounded-lg bg-vg-well/60 hover:bg-vg-surface-alt border border-vg-line transition">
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
          <span className="font-display text-xs font-bold text-vg-ink truncate max-w-[110px]">
            {request.name}
          </span>
          {cleanUsername && (
            <span className="text-[11px] text-vg-accent font-mono truncate">
              @{cleanUsername}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => onAccept(request.id)}
          className="h-6.5 w-6.5 rounded-md bg-vg-mint-bg hover:bg-vg-mint/25 border border-vg-mint/40 text-vg-mint flex items-center justify-center transition cursor-pointer"
          title="Accept Friend Request"
          aria-label="Accept friend request"
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>
        <button
          onClick={() => onDecline(request.id)}
          className="h-6.5 w-6.5 rounded-md bg-vg-accent/15 hover:bg-vg-accent/25 border border-vg-accent/40 text-vg-accent flex items-center justify-center transition cursor-pointer"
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
    <div className="flex items-center justify-between p-2 rounded-lg bg-vg-well/60 border border-vg-line transition">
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
          <span className="font-display text-xs font-bold text-vg-ink truncate max-w-[115px]">
            {request.name}
          </span>
          <span className="text-[11px] text-vg-brass font-display font-semibold">
            Pending...
          </span>
        </div>
      </div>

      <button
        onClick={() => onCancel(request.id)}
        className="text-vg-ink-muted hover:text-vg-accent p-1 rounded-md transition cursor-pointer"
        title="Cancel Request"
        aria-label="Cancel outgoing friend request"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
