"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  Circle,
  ChevronDown,
  UserPlus,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Friend } from "@/types/friends";
import { DEFAULT_AVATARS } from "@/consts";

interface InviteFriendsDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  friendsList: Friend[];
  onInviteFriend: (friend: Friend) => void;
  partyMemberIds?: string[];
  partyId?: string | null;
}

export function InviteFriendsDialog({
  isOpen,
  onOpenChange,
  friendsList,
  onInviteFriend,
  partyMemberIds = [],
  partyId,
}: InviteFriendsDialogProps) {
  const [invitedIds, setInvitedIds] = useState<Set<string>>(new Set());
  const [showOnline, setShowOnline] = useState(true);
  const [showOffline, setShowOffline] = useState(true);

  useEffect(() => {
    setInvitedIds(new Set());
  }, [isOpen, partyId]);

  const memberIdSet = new Set(partyMemberIds);
  const invitableFriends = friendsList.filter((f) => !memberIdSet.has(f.id));
  const onlineFriends = invitableFriends.filter(
    (f) => f.status === "online" || f.status === "ingame",
  );
  const offlineFriends = invitableFriends.filter((f) => f.status === "offline");

  const handleInvite = (friend: Friend) => {
    onInviteFriend(friend);
    setInvitedIds((prev) => new Set(prev).add(friend.id));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="board-tray bg-vg-surface text-vg-ink sm:max-w-sm w-[calc(100vw-2rem)] p-0 overflow-hidden select-none"
      >
        <DialogTitle className="sr-only">
          Invite Friends ({invitableFriends.length})
        </DialogTitle>

        <div className="flex items-center justify-between p-4 border-b border-vg-line bg-vg-surface">
          <div className="flex items-center gap-2 text-xs font-display font-extrabold tracking-wider text-vg-ink uppercase">
            <Users className="h-4 w-4 text-vg-ink-muted shrink-0" />
            <span>Friends ({invitableFriends.length})</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-1.5 hover:bg-vg-surface-alt rounded-md text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[460px] overflow-y-auto p-4 space-y-3">
          {friendsList.length === 0 ? (
            <div className="tile-well p-6 text-center border border-vg-line space-y-2">
              <Users className="h-8 w-8 text-vg-ink-muted mx-auto" />
              <div className="text-sm font-display font-bold text-vg-ink">
                No Friends Yet
              </div>
              <p className="text-xs text-vg-ink-muted font-body leading-relaxed">
                Share your invite link or party code instead — no friend request required.
              </p>
            </div>
          ) : (
            <>
              <div>
                <button
                  type="button"
                  onClick={() => setShowOnline(!showOnline)}
                  className="w-full flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-vg-mint mb-1.5 px-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Circle className="h-2 w-2 fill-vg-mint" /> Online ({onlineFriends.length})
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      !showOnline && "-rotate-90",
                    )}
                  />
                </button>

                {showOnline && (
                  <div className="space-y-1.5">
                    {onlineFriends.length === 0 ? (
                      <div className="p-2.5 text-center rounded-xs bg-vg-surface border border-vg-line text-xs text-vg-ink-muted font-body">
                        No friends currently online
                      </div>
                    ) : (
                      onlineFriends.map((friend) => {
                        const isInvited = invitedIds.has(friend.id);

                        return (
                          <div
                            key={friend.id}
                            className="flex items-center justify-between p-2 rounded-lg bg-vg-well/60 border border-vg-line"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-vg-line shrink-0">
                                <Image
                                  src={friend.avatar || DEFAULT_AVATARS.USER}
                                  alt={friend.name}
                                  fill
                                  className="object-cover object-top"
                                />
                                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-white bg-vg-mint" />
                              </div>

                              <div className="flex flex-col text-left min-w-0">
                                <span className="font-display text-xs font-bold text-vg-ink tracking-wide truncate max-w-[140px]">
                                  {friend.name}
                                </span>
                                <span className="text-xs uppercase font-display font-bold tracking-wider text-vg-mint">
                                  {friend.activity || "Online"}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleInvite(friend)}
                              disabled={isInvited}
                              className={cn(
                                "px-2.5 py-1.5 rounded-md text-xs font-display font-bold tracking-wider uppercase transition cursor-pointer flex items-center gap-1 shrink-0",
                                isInvited
                                  ? "text-vg-mint bg-vg-mint-bg border border-vg-mint/30"
                                  : "token-btn-surface hover:brightness-105",
                              )}
                            >
                              {isInvited ? (
                                <>
                                  <Check className="h-3 w-3 stroke-[2.5]" />
                                  <span>Sent</span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="h-3 w-3" />
                                  <span>Invite</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowOffline(!showOffline)}
                  className="w-full flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted mb-1.5 px-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Circle className="h-2 w-2 fill-vg-ink-muted text-vg-ink-muted" /> Offline ({offlineFriends.length})
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      !showOffline && "-rotate-90",
                    )}
                  />
                </button>

                {showOffline && (
                  <div className="space-y-1.5">
                    {offlineFriends.length === 0 ? (
                      <div className="p-2.5 text-center rounded-xs bg-vg-surface border border-vg-line text-xs text-vg-ink-muted font-body">
                        No friends offline
                      </div>
                    ) : (
                      offlineFriends.map((friend) => (
                        <div
                          key={friend.id}
                          className="flex items-center justify-between p-2 rounded-xs bg-vg-surface/60 border border-vg-line opacity-60"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative h-8 w-8 rounded-full overflow-hidden border border-vg-line shrink-0">
                              <Image
                                src={friend.avatar || DEFAULT_AVATARS.USER}
                                alt={friend.name}
                                fill
                                className="object-cover object-top grayscale"
                              />
                            </div>

                            <div className="flex flex-col text-left min-w-0">
                              <span className="font-display text-xs font-bold text-vg-ink tracking-wide truncate max-w-[140px]">
                                {friend.name}
                              </span>
                              <span className="text-xs uppercase font-body text-vg-ink-muted">
                                Offline
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
