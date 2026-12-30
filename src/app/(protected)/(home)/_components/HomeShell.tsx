"use client";

import React, { useCallback, useMemo, useState } from "react";
import { TopNavbar } from "@/components/navigation/TopNavbar";
import { HomeFriendsSidebar } from "./HomeFriendsSidebar";
import { HowToPlayModal } from "./HowToPlayModal";
import { LogoutConfirmationModal } from "./LogoutConfirmationModal";
import { useAuthStore } from "@/store/authStore";
import { usePartyStore } from "@/store/partyStore";
import { useTempResultStore } from "@/store/tempResultStore";
import { useFriends } from "@/hooks/useFriends";
import { useLobbyParty } from "../_hooks/useLobbyParty";
import { useGameLifecycle } from "../_hooks/useGameLifecycle";
import { signOut } from "@/lib/auth-client";
import { socket, clearCachedSocketToken } from "@/socket";
import { logger } from "@/lib/logger";
import { toast } from "sonner";
import { HomeContext, HomeContextValue } from "./HomeContext";

export function HomeShell({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const clearUser = useAuthStore((s) => s.clearUser);
  const party = usePartyStore((s) => s.party);

  const [isFriendsCollapsed, setIsFriendsCollapsed] = useState(true);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const friends = useFriends(user);

  const lobbyParty = useLobbyParty({
    party,
    friendsList: friends.friendsList,
  });

  const gameLifecycle = useGameLifecycle({
    party,
    userId: user?.id,
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    toast.loading("Signing out...", { id: "logout-toast" });
    try {
      socket.disconnect();
      await signOut();
    } catch (err) {
      logger.error({ err }, "Signout error");
    } finally {
      clearCachedSocketToken();
      useTempResultStore.getState().clearTempResultGame();
      clearUser();
      toast.dismiss("logout-toast");
      window.location.href = "/login";
    }
  };

  const isAnonymous = Boolean(user?.isAnonymous);

  const openHowToPlay = useCallback(() => setShowHowToPlay(true), []);
  const openLogoutModal = useCallback(() => setShowLogoutModal(true), []);
  const toggleFriends = useCallback(
    () => setIsFriendsCollapsed((prev) => !prev),
    [],
  );

  const contextValue: HomeContextValue = useMemo(
    () => ({
      friendsList: friends.friendsList,
      friendRequests: friends.friendRequests,
      friendInput: friends.friendInput,
      setFriendInput: friends.setFriendInput,
      handleAddFriend: friends.handleAddFriend,
      handleAcceptRequest: friends.handleAcceptRequest,
      handleDeclineRequest: friends.handleDeclineRequest,
      handleCancelRequest: friends.handleCancelRequest,
      handleRemoveFriend: friends.handleRemoveFriend,
      isAddingFriend: friends.isAddingFriend,

      party,
      partyInput: lobbyParty.partyInput,
      setPartyInput: lobbyParty.setPartyInput,
      copied: lobbyParty.copied,
      showPartyCode: lobbyParty.showPartyCode,
      setShowPartyCode: lobbyParty.setShowPartyCode,
      handleToggleRevealCode: lobbyParty.handleToggleRevealCode,
      isCreatingOrJoining: lobbyParty.isCreatingOrJoining,
      enrichedIncomingInvites: lobbyParty.enrichedIncomingInvites,
      handleCreateParty: lobbyParty.handleCreateParty,
      handleJoinParty: lobbyParty.handleJoinParty,
      handleJoinPartyWithCode: lobbyParty.handleJoinPartyWithCode,
      handleKickGuest: lobbyParty.handleKickGuest,
      handleLeaveParty: lobbyParty.handleLeaveParty,
      handleCopyCode: lobbyParty.handleCopyCode,
      getPartyInviteUrl: lobbyParty.getPartyInviteUrl,
      handleCopyInviteLink: lobbyParty.handleCopyInviteLink,
      onInviteFriendToParty: lobbyParty.onInviteFriendToParty,
      handleAcceptPartyInvite: lobbyParty.handleAcceptPartyInvite,
      handleDeclinePartyInvite: lobbyParty.handleDeclinePartyInvite,
      handleStartGame: gameLifecycle.handleStartGame,
      handleRematch: gameLifecycle.handleRematch,
      isStartingGame: gameLifecycle.isStartingGame,

      isFriendsCollapsed,
      setIsFriendsCollapsed,

      openHowToPlay,
      openLogoutModal,
    }),
    [
      friends.friendsList,
      friends.friendRequests,
      friends.friendInput,
      friends.setFriendInput,
      friends.handleAddFriend,
      friends.handleAcceptRequest,
      friends.handleDeclineRequest,
      friends.handleCancelRequest,
      friends.handleRemoveFriend,
      friends.isAddingFriend,
      party,
      lobbyParty.partyInput,
      lobbyParty.setPartyInput,
      lobbyParty.copied,
      lobbyParty.showPartyCode,
      lobbyParty.setShowPartyCode,
      lobbyParty.handleToggleRevealCode,
      lobbyParty.isCreatingOrJoining,
      lobbyParty.enrichedIncomingInvites,
      lobbyParty.handleCreateParty,
      lobbyParty.handleJoinParty,
      lobbyParty.handleJoinPartyWithCode,
      lobbyParty.handleKickGuest,
      lobbyParty.handleLeaveParty,
      lobbyParty.handleCopyCode,
      lobbyParty.getPartyInviteUrl,
      lobbyParty.handleCopyInviteLink,
      lobbyParty.onInviteFriendToParty,
      lobbyParty.handleAcceptPartyInvite,
      lobbyParty.handleDeclinePartyInvite,
      gameLifecycle.handleStartGame,
      gameLifecycle.handleRematch,
      gameLifecycle.isStartingGame,
      isFriendsCollapsed,
      openHowToPlay,
      openLogoutModal,
    ],
  );

  const unreadFriendsCount =
    friends.friendRequests.filter((r) => r.type === "incoming").length +
    lobbyParty.enrichedIncomingInvites.length;

  return (
    <HomeContext.Provider value={contextValue}>
      <div className="relative h-dvh max-h-dvh w-full flex flex-col bg-vg-canvas text-vg-ink select-none overflow-hidden font-body">
        <TopNavbar
          savedUsername={user?.name || "AGENT"}
          onOpenHowToPlay={openHowToPlay}
          onOpenLogout={openLogoutModal}
          onOpenFriends={toggleFriends}
          friendRequestsCount={unreadFriendsCount}
        />

        <div className="relative w-full flex-1 min-h-0 flex overflow-hidden">
          <main className="relative flex-1 min-w-0 h-full overflow-y-auto">
            {children}
          </main>

          {!isFriendsCollapsed && (
            <>
              <div
                className="fixed inset-0 z-40 bg-[#0F1923]/55 transition-opacity"
                onClick={() => setIsFriendsCollapsed(true)}
              />
              <div className="fixed inset-y-0 right-0 z-50 w-80 sm:w-84 max-w-[88vw] h-full shadow-2xl">
                <HomeFriendsSidebar
                  isFriendsCollapsed={false}
                  setIsFriendsCollapsed={setIsFriendsCollapsed}
                  isAnonymous={isAnonymous}
                  friendsList={friends.friendsList}
                  friendRequests={friends.friendRequests}
                  friendInput={friends.friendInput}
                  setFriendInput={friends.setFriendInput}
                  handleAddFriend={friends.handleAddFriend}
                  handleAcceptRequest={friends.handleAcceptRequest}
                  handleDeclineRequest={friends.handleDeclineRequest}
                  handleCancelRequest={friends.handleCancelRequest}
                  handleRemoveFriend={friends.handleRemoveFriend}
                  handleInviteFriend={lobbyParty.onInviteFriendToParty}
                  incomingPartyInvites={lobbyParty.enrichedIncomingInvites}
                  onAcceptPartyInvite={lobbyParty.handleAcceptPartyInvite}
                  onDeclinePartyInvite={lobbyParty.handleDeclinePartyInvite}
                  isAddingFriend={friends.isAddingFriend}
                />
              </div>
            </>
          )}
        </div>

        <HowToPlayModal
          isOpen={showHowToPlay}
          onClose={() => setShowHowToPlay(false)}
        />

        <LogoutConfirmationModal
          isOpen={showLogoutModal}
          onOpenChange={setShowLogoutModal}
          isAnonymous={isAnonymous}
          isLoggingOut={isLoggingOut}
          onConfirmLogout={handleLogout}
        />
      </div>
    </HomeContext.Provider>
  );
}
