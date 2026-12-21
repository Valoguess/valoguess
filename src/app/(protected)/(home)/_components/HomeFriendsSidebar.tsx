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
        "flex flex-col h-full w-full bg-vg-surface border-l border-vg-line transition-all duration-300 shrink-0 select-none overflow-hidden justify-between",
      )}
    >
      <div
        onClick={handleHeaderClick}
        className={cn(
          "border-b border-vg-line shrink-0 bg-vg-rail transition-colors",
          isFriendsCollapsed
            ? "p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-vg-surface-alt group"
            : "flex items-center justify-between p-3.5",
        )}
        title={isFriendsCollapsed ? "Friends" : undefined}
      >
        {isFriendsCollapsed ? (
          <div className="flex flex-col items-center gap-1.5 w-full">
            {isAnonymous ? (
              <Lock className="h-4 w-4 text-vg-ink-muted" />
            ) : (
              <div className="relative">
                <Users className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink transition-colors" />
                {(incomingRequests.length > 0 ||
                  incomingPartyInvites.length > 0) && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-vg-accent animate-ping" />
                )}
              </div>
            )}
            <ChevronLeft className="h-3.5 w-3.5 text-vg-ink-muted group-hover:text-vg-ink transition-colors" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs font-display font-extrabold uppercase tracking-wider text-vg-ink truncate">
              {isAnonymous ? (
                <>
                  <Lock className="h-4 w-4 text-vg-ink-muted shrink-0" />
                  <span>Friends</span>
                  <span className="text-[10px] font-display font-bold text-vg-ink-muted bg-vg-surface-alt px-1.5 py-0.5 rounded-full border border-vg-line">
                    Optional
                  </span>
                </>
              ) : (
                <>
                  <Users className="h-4 w-4 text-vg-ink-muted shrink-0" />
                  <span>Friends ({friendsList.length})</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleExplicitClose}
              className="p-1.5 hover:bg-vg-surface-alt rounded-md text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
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
        <div className="mx-3 mt-3 p-2.5 rounded-lg bg-vg-well/60 hover:bg-vg-surface-alt border border-vg-line flex items-center justify-between gap-2.5 transition group shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-8 w-8 overflow-hidden shrink-0">
              <Image
                src={user.image || DEFAULT_AVATARS.USER}
                alt={user.name || "Me"}
                fill
                className="object-cover object-top rounded-full"
              />
              <div className="absolute bottom-0 right-0 h-2 w-2 z-10 bg-vg-mint rounded-full border border-vg-surface" />
            </div>

            <div className="flex flex-col min-w-0 text-left">
              <span className="text-xs font-mono font-bold text-vg-accent tracking-tight truncate leading-tight cursor-text select-text">
                @{user.username.replace(/^@/, "")}
              </span>
              <span className="text-[11px] font-normal text-vg-ink-muted truncate leading-tight font-body">
                You
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyUsername}
            className="token-btn-surface px-2 py-1 text-[11px] font-display font-bold flex items-center gap-1 transition shrink-0 cursor-pointer"
            title="Copy username to share with friends"
          >
            {copiedId ? (
              <>
                <Check className="h-3 w-3 text-vg-mint" />
                <span className="text-vg-mint">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}

      {!isFriendsCollapsed && !isAnonymous && (
        <div className="tile-well mx-3 mt-2.5 flex items-center border border-vg-line p-1 gap-1 shrink-0 text-[11px] font-display font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab("all")}
            className={cn(
              "flex-1 py-1.5 px-2 rounded-md transition text-center flex items-center justify-center gap-1.5 cursor-pointer",
              activeTab === "all"
                ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-line"
                : "text-vg-ink-muted hover:text-vg-ink",
            )}
          >
            <span>Friends</span>
            <span className="opacity-75">
              ({friendsList.length})
            </span>
          </button>

          <button
            onClick={() => setActiveTab("requests")}
            className={cn(
              "flex-1 py-1.5 px-2 rounded-md transition text-center flex items-center justify-center gap-1.5 cursor-pointer",
              activeTab === "requests"
                ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-line"
                : "text-vg-ink-muted hover:text-vg-ink",
            )}
          >
            <span>Requests</span>
            {totalRequestsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-vg-accent text-[#FAF7F0]">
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
                className="relative h-8 w-8 rounded-md bg-vg-accent/15 border border-vg-accent/60 flex items-center justify-center text-vg-accent cursor-pointer hover:scale-105 transition"
                title={`${incomingRequests.length} Pending Friend Request(s)`}
              >
                <UserCheck className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-vg-accent text-[#FAF7F0] text-[10px] font-bold flex items-center justify-center">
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
                  className="relative h-8 w-8 rounded-full overflow-hidden border border-vg-line hover:border-vg-line-strong transition cursor-pointer hover:scale-105 shrink-0"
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
                    <span className="flex items-center gap-1.5 text-vg-accent">
                      <Clock className="h-3 w-3" /> Pending Requests (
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
                    className="p-2.5 rounded-lg bg-vg-accent/10 border border-vg-accent/35 flex items-center justify-between text-vg-accent hover:bg-vg-accent/15 transition cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      <span className="text-xs font-display font-bold uppercase tracking-wider">
                        {incomingRequests.length} Pending Request
                        {incomingRequests.length > 1 ? "s" : ""}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-vg-ink group-hover:underline">
                      View →
                    </span>
                  </div>
                )}

                {friendsList.length === 0 ? (
                  <div className="tile-well p-4 text-center border border-vg-line space-y-1.5 my-2">
                    <Users className="h-6 w-6 text-vg-ink-muted/60 mx-auto mb-1" />
                    <div className="text-xs font-display font-bold text-vg-ink uppercase tracking-wider">
                      No Friends Yet
                    </div>
                    <div className="text-xs text-vg-ink-muted leading-normal font-body">
                      Share a party code or invite link anytime — or add friends below.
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
