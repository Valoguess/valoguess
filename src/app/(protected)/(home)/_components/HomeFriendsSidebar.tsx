"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  Users,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  Send,
  UserCheck,
  Circle,
  Lock,
  Radio,
  Check,
  Copy,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { Friend, FriendRequest } from "@/types/friends";
import { IncomingPartyInvite } from "@/types/party";
import { DEFAULT_AVATARS } from "@/consts";
import { FriendRow } from "./friends/FriendRow";
import {
  IncomingRequestRow,
  OutgoingRequestRow,
} from "./friends/FriendRequestRow";
import { AddFriendForm } from "./friends/AddFriendForm";
import { GuestLockedView } from "./friends/GuestLockedView";
import { RemoveFriendModal } from "./friends/RemoveFriendModal";

interface HomeFriendsSidebarProps {
  isFriendsCollapsed: boolean;
  setIsFriendsCollapsed: (collapsed: boolean) => void;
  isAnonymous?: boolean;
  friendsList: Friend[];
  friendRequests: FriendRequest[];
  friendInput: string;
  setFriendInput: (val: string) => void;
  handleAddFriend: (e: React.FormEvent) => void;
  handleAcceptRequest: (requestId: string) => void;
  handleDeclineRequest: (requestId: string) => void;
  handleCancelRequest: (requestId: string) => void;
  handleRemoveFriend: (friendId: string) => void | Promise<void>;
  handleInviteFriend: (friend: Friend) => void;
  invitedFriendIds?: string[];
  onCancelInviteFriend?: (friend: Friend) => void;
  incomingPartyInvites?: IncomingPartyInvite[];
  onAcceptPartyInvite?: (inviteId: string, partyId: string) => void;
  onDeclinePartyInvite?: (inviteId: string) => void;
  isAddingFriend?: boolean;
}

export function HomeFriendsSidebar({
  isFriendsCollapsed,
  setIsFriendsCollapsed,
  isAnonymous = false,
  friendsList,
  friendRequests,
  friendInput,
  setFriendInput,
  handleAddFriend,
  handleAcceptRequest,
  handleDeclineRequest,
  handleCancelRequest,
  handleRemoveFriend,
  handleInviteFriend,
  incomingPartyInvites = [],
  onAcceptPartyInvite,
  onDeclinePartyInvite,
  isAddingFriend = false,
}: HomeFriendsSidebarProps) {
  const { user } = useAuthStore();
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyUsername = () => {
    if (!user?.username) return;
    navigator.clipboard.writeText(user.username.replace(/^@/, ""));
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const [friendToRemove, setFriendToRemove] = useState<Friend | null>(null);
  const [isRemovingFriend, setIsRemovingFriend] = useState(false);

  const confirmRemoveFriend = async () => {
    if (!friendToRemove) return;
    setIsRemovingFriend(true);
    try {
      await handleRemoveFriend(friendToRemove.id);
    } finally {
      setIsRemovingFriend(false);
      setFriendToRemove(null);
    }
  };

  const asideRef = useRef<HTMLElement | null>(null);

  const handleExplicitClose = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsFriendsCollapsed(true);
  };

  const handleHeaderClick = () => {
    if (isFriendsCollapsed) {
      setIsFriendsCollapsed(false);
    }
  };

  useEffect(() => {
    if (isFriendsCollapsed) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (friendToRemove) return;
      if (asideRef.current && !asideRef.current.contains(e.target as Node)) {
        setIsFriendsCollapsed(true);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !friendToRemove) {
        setIsFriendsCollapsed(true);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFriendsCollapsed, friendToRemove, setIsFriendsCollapsed]);

  const [showOnline, setShowOnline] = useState(true);
  const [showOffline, setShowOffline] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "requests">("all");

  const incomingRequests = friendRequests.filter((r) => r.type === "incoming");
  const outgoingRequests = friendRequests.filter((r) => r.type === "outgoing");

  const unlistedInviteFriends: Friend[] = incomingPartyInvites
    .filter((inv) => !friendsList.some((f) => f.id === inv.sender.id))
    .map((inv) => ({
      id: inv.sender.id,
      name: inv.sender.name || "Player",
      username: inv.sender.username,
      avatar: inv.sender.avatar || DEFAULT_AVATARS.USER,
      status: "online",
      activity: "In Lobby",
    }));

  const onlineFriends = [
    ...unlistedInviteFriends,
    ...friendsList.filter(
      (f) =>
        f.status === "online" ||
        f.status === "ingame" ||
        incomingPartyInvites.some((inv) => inv.sender.id === f.id),
    ),
  ];
  const offlineFriends = friendsList.filter(
    (f) =>
      f.status === "offline" &&
      !incomingPartyInvites.some((inv) => inv.sender.id === f.id),
  );
  const totalRequestsCount = incomingRequests.length + outgoingRequests.length;

  return (
    <aside
      ref={asideRef}
      className={cn(
        "flex flex-col h-full w-full bg-vg-surface/95 border-l border-vg-line backdrop-blur-xl transition-all duration-300 shrink-0 select-none overflow-hidden justify-between",
      )}
    >
      <div
        onClick={handleHeaderClick}
        className={cn(
          "border-b border-vg-line shrink-0 bg-vg-canvas/70 transition-colors",
          isFriendsCollapsed
            ? "p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-vg-surface-alt group"
            : "flex items-center justify-between p-3.5",
        )}
        title={isFriendsCollapsed ? "Friends" : undefined}
      >
        {isFriendsCollapsed ? (
          <div className="flex flex-col items-center gap-1.5 w-full">
            {isAnonymous ? (
              <Lock className="h-4 w-4 text-[#FF4655]" />
            ) : (
              <div className="relative">
                <Users className="h-4 w-4 text-[#FF4655] group-hover:scale-110 transition-transform" />
                {(incomingRequests.length > 0 ||
                  incomingPartyInvites.length > 0) && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-sm bg-[#FF4655] animate-ping" />
                )}
              </div>
            )}
            <ChevronLeft className="h-3.5 w-3.5 text-vg-ink-muted group-hover:text-[#FF4655] transition-colors" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-vg-ink truncate">
              {isAnonymous ? (
                <>
                  <Lock className="h-4 w-4 text-[#FF4655] shrink-0" />
                  <span>FRIENDS</span>
                  <span className="text-xs font-mono text-[#FF4655] bg-[#FF4655]/10 px-1.5 py-0.5 rounded-sm border border-[#FF4655]/25">
                    LOCKED
                  </span>
                </>
              ) : (
                <>
                  <Users className="h-4 w-4 text-[#FF4655] shrink-0" />
                  <span>FRIENDS ({friendsList.length})</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleExplicitClose}
              className="p-1 hover:bg-vg-surface-alt rounded-sm text-vg-ink-muted hover:text-vg-ink transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
              title="Close Friends Menu"
              aria-label="Close friends menu"
            >
              <X className="h-4 w-4 lg:hidden" />
              <ChevronRight className="h-4 w-4 hidden lg:block" />
            </button>
          </>
        )}
      </div>

      {!isFriendsCollapsed && !isAnonymous && user?.username && (
        <div className="mx-3 mt-3 p-2.5 rounded-sm bg-vg-canvas/70 hover:bg-vg-surface-alt border border-vg-line flex items-center justify-between gap-2.5 transition group shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-8 w-8 overflow-hidden shrink-0">
              <Image
                src={user.image || DEFAULT_AVATARS.USER}
                alt={user.name || "Me"}
                fill
                className="object-cover object-top rounded-full"
              />
              <div className="absolute bottom-0 right-0 h-1.5 w-1.5 z-10 bg-mint rounded-full" />
            </div>

            <div className="flex flex-col min-w-0 text-left">
              <span className="text-xs font-display font-bold text-[#FF4655] tracking-wider truncate leading-tight cursor-text select-text">
                @{user.username.replace(/^@/, "")}
              </span>
              <span className="text-xs font-normal text-vg-ink-muted truncate leading-tight font-sans">
                You
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyUsername}
            className="px-2 py-1 bg-[#FF4655]/10 hover:bg-[#FF4655] text-[#FF4655] hover:text-white border border-[#FF4655]/30 rounded-sm text-xs font-mono font-medium flex items-center gap-1.5 transition shrink-0 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
            title="Copy username to share with friends"
          >
            {copiedId ? (
              <>
                <Check className="h-3 w-3 text-vg-mint" />
                <span className="text-vg-mint">COPIED</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>COPY</span>
              </>
            )}
          </button>
        </div>
      )}

      {!isFriendsCollapsed && !isAnonymous && (
        <div className="flex items-center border-b border-vg-line bg-vg-canvas/40 p-1.5 gap-1 shrink-0 text-xs font-display font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "flex-1 py-1.5 px-2 rounded-sm transition text-center flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong",
              activeTab === "all"
                ? "bg-[#FF4655] text-white"
                : "text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt",
            )}
          >
            <span>FRIENDS</span>
            <span className="text-xs opacity-80">
              ({friendsList.length})
            </span>
          </button>

          <button
            onClick={() => setActiveTab("requests")}
            className={cn(
              "flex-1 py-1.5 px-2 rounded-sm transition text-center flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong",
              activeTab === "requests"
                ? "bg-[#FF4655] text-white"
                : "text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt",
            )}
          >
            <span>REQUESTS</span>
            {totalRequestsCount > 0 && (
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-sm text-xs font-bold",
                  activeTab === "requests"
                    ? "bg-white text-[#FF4655]"
                    : "bg-[#FF4655] text-white",
                )}
              >
                {totalRequestsCount}
              </span>
            )}
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-3.5 scrollbar-thin">
        {isAnonymous ? (
          <GuestLockedView
            isCollapsed={isFriendsCollapsed}
            onExpand={() => setIsFriendsCollapsed(false)}
          />
        ) : isFriendsCollapsed ? (
          <div className="flex flex-col items-center space-y-2.5">
            {incomingPartyInvites.length > 0 && (
              <div
                onClick={() => setIsFriendsCollapsed(false)}
                className="relative h-8 w-8 rounded-sm bg-vg-mint-bg border border-vg-mint flex items-center justify-center text-vg-mint cursor-pointer hover:scale-105 transition"
                title={`${incomingPartyInvites.length} Pending Party Invite(s)`}
              >
                <Radio className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-sm bg-vg-mint text-white dark:text-[#0F1923] text-xs font-bold flex items-center justify-center">
                  {incomingPartyInvites.length}
                </span>
              </div>
            )}

            {incomingRequests.length > 0 && (
              <div
                onClick={() => setIsFriendsCollapsed(false)}
                className="relative h-8 w-8 rounded-sm bg-[#FF4655]/20 border border-[#FF4655] flex items-center justify-center text-[#FF4655] cursor-pointer hover:scale-105 transition"
                title={`${incomingRequests.length} Pending Friend Request(s)`}
              >
                <UserCheck className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-sm bg-[#FF4655] text-white text-xs font-bold flex items-center justify-center">
                  {incomingRequests.length}
                </span>
              </div>
            )}

            {[...friendsList]
              .sort((a, b) => {
                const score = (s: string) =>
                  s === "ingame" ? 2 : s === "online" ? 1 : 0;
                return score(b.status) - score(a.status);
              })
              .map((friend) => (
                <div
                  key={friend.id}
                  onClick={() => setIsFriendsCollapsed(false)}
                  className="relative h-8 w-8 rounded-full overflow-hidden border border-vg-line hover:border-[#FF4655] transition cursor-pointer hover:scale-105 shrink-0"
                  title={`${friend.name} (${friend.status})`}
                >
                  <Image
                    src={friend.avatar}
                    alt={friend.name}
                    fill
                    className={cn(
                      "object-cover object-top",
                      friend.status === "offline" && "opacity-40 grayscale",
                    )}
                  />
                  <div
                    className={cn(
                      "absolute bottom-0 right-0 h-2 w-2 rounded-full border border-vg-surface",
                      friend.status === "online"
                        ? "bg-mint"
                        : friend.status === "ingame"
                          ? "bg-amber-400"
                          : "bg-zinc-600",
                    )}
                  />
                </div>
              ))}
          </div>
        ) : (
          <>
            {activeTab === "requests" ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted mb-1.5 px-1">
                    <span className="flex items-center gap-1.5 text-[#FF4655]">
                      <Clock className="h-3 w-3" /> PENDING REQUESTS (
                      {incomingRequests.length})
                    </span>
                  </div>

                  {incomingRequests.length === 0 ? (
                    <div className="p-3 text-center rounded-sm bg-vg-canvas/60 border border-vg-line text-xs text-vg-ink-muted font-mono">
                      No incoming friend requests
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {incomingRequests.map((req) => (
                        <IncomingRequestRow
                          key={req.id}
                          request={req}
                          onAccept={handleAcceptRequest}
                          onDecline={handleDeclineRequest}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted mb-1.5 px-1">
                    <span className="flex items-center gap-1.5 text-vg-ink-muted">
                      <Send className="h-3 w-3" /> SENT REQUESTS (
                      {outgoingRequests.length})
                    </span>
                  </div>

                  {outgoingRequests.length === 0 ? (
                    <div className="p-3 text-center rounded-sm bg-vg-canvas/60 border border-vg-line text-xs text-vg-ink-muted font-mono">
                      No outgoing sent requests
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {outgoingRequests.map((req) => (
                        <OutgoingRequestRow
                          key={req.id}
                          request={req}
                          onCancel={handleCancelRequest}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                {incomingRequests.length > 0 && (
                  <div
                    onClick={() => setActiveTab("requests")}
                    className="p-2.5 rounded-sm bg-[#FF4655]/15 border border-[#FF4655]/40 flex items-center justify-between text-[#FF4655] hover:bg-[#FF4655]/20 transition cursor-pointer group active:scale-98"
                  >
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      <span className="text-xs font-display font-bold uppercase tracking-wider">
                        {incomingRequests.length} Pending Request
                        {incomingRequests.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-vg-ink group-hover:underline">
                      VIEW →
                    </span>
                  </div>
                )}

                {friendsList.length === 0 ? (
                  <div className="p-4 text-center rounded-sm bg-vg-canvas/60 border border-vg-line space-y-1.5 my-2">
                    <Users className="h-6 w-6 text-vg-ink-muted/60 mx-auto mb-1" />
                    <div className="text-xs font-display font-bold text-vg-ink uppercase tracking-wider">
                      NO FRIENDS YET
                    </div>
                    <div className="text-xs text-vg-ink-muted leading-normal font-sans">
                      Send a friend request using the input below to add
                      players.
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <button
                        onClick={() => setShowOnline(!showOnline)}
                        className="w-full flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-vg-ink-soft mb-1.5 px-1 hover:text-vg-ink transition cursor-pointer active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
                      >
                        <span className="flex items-center gap-1.5 text-vg-mint">
                          <Circle className="h-2 w-2 fill-vg-mint text-vg-mint" /> ONLINE (
                          {onlineFriends.length})
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 transition-transform",
                            !showOnline && "-rotate-90",
                          )}
                        />
                      </button>

                      {showOnline && (
                        <div className="space-y-1.5">
                          {onlineFriends.length === 0 ? (
                            <div className="p-2.5 text-center rounded-sm bg-vg-canvas/60 border border-vg-line text-xs text-vg-ink-muted font-mono">
                              No friends currently online
                            </div>
                          ) : (
                            [...onlineFriends]
                              .sort((a, b) => {
                                const aHasInvite = incomingPartyInvites.some(
                                  (inv) =>
                                    inv.sender.id === a.id ||
                                    (a.username &&
                                      inv.sender.username === a.username) ||
                                    inv.sender.name.toLowerCase() ===
                                      a.name.toLowerCase(),
                                );
                                const bHasInvite = incomingPartyInvites.some(
                                  (inv) =>
                                    inv.sender.id === b.id ||
                                    (b.username &&
                                      inv.sender.username === b.username) ||
                                    inv.sender.name.toLowerCase() ===
                                      b.name.toLowerCase(),
                                );
                                if (aHasInvite && !bHasInvite) return -1;
                                if (!aHasInvite && bHasInvite) return 1;
                                return 0;
                              })
                              .map((friend) => {
                                const incomingInviteForFriend =
                                  incomingPartyInvites.find(
                                    (inv) =>
                                      inv.sender.id === friend.id ||
                                      (friend.username &&
                                        inv.sender.username ===
                                          friend.username) ||
                                      inv.sender.name.toLowerCase() ===
                                        friend.name.toLowerCase(),
                                  );

                                return (
                                  <FriendRow
                                    key={friend.id}
                                    friend={friend}
                                    onSelectToRemove={setFriendToRemove}
                                    onInvite={handleInviteFriend}
                                    hasIncomingInvite={Boolean(
                                      incomingInviteForFriend,
                                    )}
                                    onAcceptIncomingInvite={
                                      incomingInviteForFriend
                                        ? () =>
                                            onAcceptPartyInvite?.(
                                              incomingInviteForFriend.id,
                                              incomingInviteForFriend.partyId ||
                                                incomingInviteForFriend.roomId ||
                                                "",
                                            )
                                        : undefined
                                    }
                                    onDeclineIncomingInvite={
                                      incomingInviteForFriend
                                        ? () =>
                                            onDeclinePartyInvite?.(
                                              incomingInviteForFriend.id,
                                            )
                                        : undefined
                                    }
                                  />
                                );
                              })
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        onClick={() => setShowOffline(!showOffline)}
                        className="w-full flex items-center justify-between text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted mb-1.5 px-1 hover:text-vg-ink transition cursor-pointer active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
                      >
                        <span className="flex items-center gap-1.5 text-vg-ink-muted">
                          <Circle className="h-2 w-2 fill-zinc-500 text-zinc-500" /> OFFLINE ({offlineFriends.length})
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 transition-transform",
                            !showOffline && "-rotate-90",
                          )}
                        />
                      </button>

                      {showOffline && (
                        <div className="space-y-1.5">
                          {offlineFriends.length === 0 ? (
                            <div className="p-2.5 text-center rounded-sm bg-vg-canvas/60 border border-vg-line text-xs text-vg-ink-muted font-mono">
                              No offline friends
                            </div>
                          ) : (
                            offlineFriends.map((friend) => (
                              <FriendRow
                                key={friend.id}
                                friend={friend}
                                onSelectToRemove={setFriendToRemove}
                              />
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {!isFriendsCollapsed && !isAnonymous && (
        <AddFriendForm
          friendInput={friendInput}
          setFriendInput={setFriendInput}
          onSubmit={handleAddFriend}
          isAddingFriend={isAddingFriend}
          currentUsername={user?.username}
        />
      )}

      <RemoveFriendModal
        friendToRemove={friendToRemove}
        onClose={() => setFriendToRemove(null)}
        onConfirm={confirmRemoveFriend}
        isRemoving={isRemovingFriend}
      />
    </aside>
  );
}

export { HomeFriendsSidebar as LobbyFriendsSidebar };
