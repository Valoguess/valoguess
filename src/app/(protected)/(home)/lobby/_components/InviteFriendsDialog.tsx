"use client";

import { useState } from "react";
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
}

export function InviteFriendsDialog({
  isOpen,
  onOpenChange,
  friendsList,
  onInviteFriend,
}: InviteFriendsDialogProps) {
  const [invitedIds, setInvitedIds] = useState<Set<string>>(new Set());
  const [showOnline, setShowOnline] = useState(true);
  const [showOffline, setShowOffline] = useState(true);

  const onlineFriends = friendsList.filter(
    (f) => f.status === "online" || f.status === "ingame",
  );
  const offlineFriends = friendsList.filter((f) => f.status === "offline");

  const handleInvite = (friend: Friend) => {
    onInviteFriend(friend);
    setInvitedIds((prev) => new Set(prev).add(friend.id));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="bg-[#ECE8E1] border-2 border-[#0F1923] text-[#0F1923] sm:max-w-sm w-[calc(100vw-2rem)] p-0 overflow-hidden select-none rounded-xs shadow-2xl"
      >
        <DialogTitle className="sr-only">
          Invite Friends ({friendsList.length})
        </DialogTitle>

        <div className="flex items-center justify-between p-4 border-b-2 border-[#0F1923]/12 bg-white">
          <div className="flex items-center gap-2 text-xs font-valorant font-extrabold tracking-wider text-[#0F1923] uppercase">
            <Users className="h-4 w-4 text-[#FF4655] shrink-0" />
            <span>Invite Friends ({friendsList.length})</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-1 hover:bg-[#ECE8E1] rounded-xs text-[#0F1923] transition cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[460px] overflow-y-auto p-4 space-y-3">
          {friendsList.length === 0 ? (
            <div className="p-6 text-center rounded-xs bg-white border-2 border-[#0F1923]/15 space-y-2">
              <Users className="h-8 w-8 text-[#4F6070] mx-auto" />
              <div className="text-sm font-valorant font-bold text-[#0F1923] uppercase tracking-wider">
                No Friends Yet
              </div>
              <p className="text-xs text-[#4F6070] font-body leading-relaxed">
                Share your invite link or party code instead — no friend request required.
              </p>
            </div>
          ) : (
            <>
              <div>
                <button
                  type="button"
                  onClick={() => setShowOnline(!showOnline)}
                  className="w-full flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-[#0D947A] mb-1.5 px-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Circle className="h-2 w-2 fill-[#0D947A]" /> Online ({onlineFriends.length})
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
                      <div className="p-2.5 text-center rounded-xs bg-white border border-[#0F1923]/15 text-xs text-[#4F6070] font-body">
                        No friends currently online
                      </div>
                    ) : (
                      onlineFriends.map((friend) => {
                        const isInvited = invitedIds.has(friend.id);

                        return (
                          <div
                            key={friend.id}
                            className="flex items-center justify-between p-2 rounded-xs bg-white border-2 border-[#0F1923]/15"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#0F1923]/20 shrink-0">
                                <Image
                                  src={friend.avatar || DEFAULT_AVATARS.USER}
                                  alt={friend.name}
                                  fill
                                  className="object-cover object-top"
                                />
                                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-white bg-[#0D947A]" />
                              </div>

                              <div className="flex flex-col text-left min-w-0">
                                <span className="font-display text-xs font-bold text-[#0F1923] tracking-wide truncate max-w-[140px]">
                                  {friend.name}
                                </span>
                                <span className="text-xs uppercase font-display font-bold tracking-wider text-[#0D947A]">
                                  {friend.activity || "Online"}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleInvite(friend)}
                              disabled={isInvited}
                              className={cn(
                                "px-2.5 py-1.5 rounded-xs text-xs font-display font-bold tracking-wider uppercase transition cursor-pointer flex items-center gap-1 shrink-0",
                                isInvited
                                  ? "text-[#0D947A] bg-[#0D947A]/10 border border-[#0D947A]/30"
                                  : "text-white bg-[#FF4655] hover:bg-[#e03847]",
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
                  className="w-full flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-[#4F6070] mb-1.5 px-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Circle className="h-2 w-2 fill-[#667584] text-[#667584]" /> Offline ({offlineFriends.length})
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
                      <div className="p-2.5 text-center rounded-xs bg-white border border-[#0F1923]/15 text-xs text-[#4F6070] font-body">
                        No friends offline
                      </div>
                    ) : (
                      offlineFriends.map((friend) => (
                        <div
                          key={friend.id}
                          className="flex items-center justify-between p-2 rounded-xs bg-white/60 border border-[#0F1923]/10 opacity-60"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative h-8 w-8 rounded-full overflow-hidden border border-[#0F1923]/15 shrink-0">
                              <Image
                                src={friend.avatar || DEFAULT_AVATARS.USER}
                                alt={friend.name}
                                fill
                                className="object-cover object-top grayscale"
                              />
                            </div>

                            <div className="flex flex-col text-left min-w-0">
                              <span className="font-display text-xs font-bold text-[#0F1923] tracking-wide truncate max-w-[140px]">
                                {friend.name}
                              </span>
                              <span className="text-xs uppercase font-body text-[#4F6070]">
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
