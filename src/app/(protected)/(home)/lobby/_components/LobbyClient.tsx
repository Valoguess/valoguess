"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useGameSettingsStore } from "@/store/gameSettingsStore";
import { LobbySubheader, type LobbySelectedMode } from "./LobbySubheader";
import { LobbyLeftPanel } from "./LobbyLeftPanel";
import { LobbyCenterSlots } from "./LobbyCenterSlots";
import { CalloutsLobbyTray } from "./CalloutsLobbyTray";
import { ThirdWheelLobbyTray } from "./ThirdWheelLobbyTray";
import { SoloLobbyStage } from "./SoloLobbyStage";
import { PartyChatOverlay } from "@/components/chat/PartyChatOverlay";
import { InviteFriendsDialog } from "./InviteFriendsDialog";
import { JoinPartyDialog } from "./JoinPartyDialog";
import { useHomeContext } from "../../_components/HomeContext";
import { setPartyMode } from "@/socket/emitter";
import type {
  EndlessPersonalBest,
  EndlessSoloMode,
  SoloDailyHub,
} from "@/lib/solo/types";

interface LobbyClientProps {
  initialSoloHub?: SoloDailyHub | null;
  initialEndlessPbs?: Record<EndlessSoloMode, EndlessPersonalBest> | null;
  initialSoloHubError?: string | null;
}

export function LobbyClient({
  initialSoloHub,
  initialEndlessPbs,
  initialSoloHubError,
}: LobbyClientProps = {}) {
  const { user } = useAuthStore();
  const searchParams = useSearchParams();
  const queryMode = searchParams.get("mode")?.toLowerCase();
  const hasPartyQuery = Boolean(searchParams.get("party"));
  const [savedUsername, setSavedUsername] = useState<string>("AGENT");
  const [selectedMode, setSelectedMode] = useState<LobbySelectedMode>(
    queryMode === "callouts"
      ? "CALLOUTS"
      : queryMode === "third-wheel"
        ? "THIRD_WHEEL"
        : queryMode === "guess-agent"
          ? "GUESS_AGENT"
          : queryMode === "daily" || queryMode === "solo"
            ? "SOLO_DAILY"
            : hasPartyQuery
              ? "GUESS_AGENT"
              : "SOLO_DAILY",
  );
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);

  const {
    questionMode,
    setQuestionMode,
    difficulty,
    setDifficulty,
    timer,
    setTimer,
    maxNos,
    setMaxNos,
    maxGuesses,
    setMaxGuesses,
    questionCount,
    setQuestionCount,
    showMoreOptions,
    setShowMoreOptions,
  } = useGameSettingsStore();

  const {
    party,
    friendsList,
    showPartyCode,
    handleToggleRevealCode,
    isCreatingOrJoining,
    isStartingGame,
    handleCreateParty,
    handleJoinPartyWithCode,
    handleKickGuest,
    handleLeaveParty,
    handleCopyCode,
    handleCopyInviteLink,
    copied,
    onInviteFriendToParty,
    handleStartGame,
  } = useHomeContext();

  const myId = user?.id;
  const isHost = party ? party.leaderId === myId : true;
  const me =
    party?.members.find((m) => m.id === myId) ||
    (user ? { id: user.id, name: user.name || "AGENT" } : null);
  const opponent = party?.members.find((m) => m.id !== myId);

  const memberCount = party?.members?.length ?? 1;
  const effectiveMode: LobbySelectedMode =
    selectedMode === "SOLO_DAILY" && memberCount <= 1 && !hasPartyQuery
      ? "SOLO_DAILY"
      : party?.selectedMode
        ? party.selectedMode === "CALLOUTS"
          ? "CALLOUTS"
          : party.selectedMode === "THIRD_WHEEL"
            ? "THIRD_WHEEL"
            : "GUESS_AGENT"
        : selectedMode;

  const socketMode: "GUESS_AGENT" | "THIRD_WHEEL" | "CALLOUTS" =
    effectiveMode === "CALLOUTS"
      ? "CALLOUTS"
      : effectiveMode === "THIRD_WHEEL"
        ? "THIRD_WHEEL"
        : "GUESS_AGENT";

  const handleSelectMode = (mode: LobbySelectedMode) => {
    if (!isHost) return;
    const currentMemberCount = party?.members?.length || 1;
    if (mode === "SOLO_DAILY") {
      if (currentMemberCount > 1) return;
      setSelectedMode("SOLO_DAILY");
      return;
    }
    if (
      (mode === "GUESS_AGENT" && currentMemberCount > 2) ||
      (mode === "THIRD_WHEEL" && currentMemberCount > 3)
    ) {
      return;
    }
    setSelectedMode(mode);
    if (party) {
      setPartyMode(mode);
    }
  };

  useEffect(() => {
    if (party?.selectedMode) {
      setSelectedMode(
        party.selectedMode === "CALLOUTS"
          ? "CALLOUTS"
          : party.selectedMode === "THIRD_WHEEL"
            ? "THIRD_WHEEL"
            : "GUESS_AGENT",
      );
    }
  }, [party?.selectedMode]);

  useEffect(() => {
    if (user?.name) {
      setSavedUsername(user.name);
    }
  }, [user]);

  return (
    <div className="relative min-h-full lg:h-full w-full flex flex-col justify-between select-none lg:overflow-y-auto font-body bg-tabletop text-vg-ink">
      <LobbySubheader
        party={party}
        isHost={isHost}
        selectedMode={effectiveMode}
        onSelectMode={handleSelectMode}
        onLeaveParty={handleLeaveParty}
      />

      {effectiveMode === "SOLO_DAILY" ? (
        <SoloLobbyStage
          savedUsername={savedUsername}
          initialHub={initialSoloHub}
          initialEndlessPbs={initialEndlessPbs}
          initialHubError={initialSoloHubError}
        />
      ) : effectiveMode === "THIRD_WHEEL" ? (
        <div className="relative z-10 flex-1 flex items-center justify-center w-full lg:min-h-0 px-3 sm:px-6 lg:px-8 py-3 pb-6 lg:pb-3 lg:overflow-y-auto">
          <ThirdWheelLobbyTray
            party={party}
            myId={myId}
            isHost={isHost}
            showPartyCode={showPartyCode}
            onToggleRevealCode={() => handleToggleRevealCode(socketMode)}
            onCopyCode={() => handleCopyCode(socketMode)}
            onCopyLink={() => handleCopyInviteLink(socketMode)}
            copied={copied}
            onOpenJoinDialog={() => setIsJoinDialogOpen(true)}
            onOpenInviteDialog={() => setIsInviteDialogOpen(true)}
            onKickPlayer={(playerId) => handleKickGuest(playerId)}
            isCreatingOrJoining={isCreatingOrJoining}
          />
        </div>
      ) : effectiveMode === "CALLOUTS" ? (
        <div className="relative z-10 flex-1 flex items-center justify-center w-full lg:min-h-0 px-3 sm:px-6 lg:px-8 py-3 pb-6 lg:pb-3 lg:overflow-y-auto">
          <CalloutsLobbyTray
            party={party}
            myId={myId}
            isHost={isHost}
            showPartyCode={showPartyCode}
            onToggleRevealCode={() => handleToggleRevealCode(socketMode)}
            onCopyCode={() => handleCopyCode(socketMode)}
            onCopyLink={() => handleCopyInviteLink(socketMode)}
            copied={copied}
            onOpenJoinDialog={() => setIsJoinDialogOpen(true)}
            onOpenInviteDialog={() => setIsInviteDialogOpen(true)}
            onKickPlayer={(playerId) => handleKickGuest(playerId)}
            isCreatingOrJoining={isCreatingOrJoining}
          />
        </div>
      ) : (
        <div className="relative z-10 flex-1 flex flex-col lg:justify-between items-center w-full lg:min-h-0 px-3 sm:px-6 lg:px-8 py-2 sm:py-3 pb-6 lg:pb-3 gap-3 lg:overflow-y-auto">
          <div className="w-full lg:flex-1 flex items-center justify-center min-w-0 lg:min-h-0 lg:my-auto py-2">
            <LobbyCenterSlots
              party={party}
              me={me}
              opponent={opponent}
              isHost={isHost}
              savedUsername={savedUsername}
              handleKickGuest={() => handleKickGuest(opponent?.id)}
              onOpenInviteDialog={() => setIsInviteDialogOpen(true)}
              onCopyCode={() => handleCopyCode(socketMode)}
              onCopyLink={() => handleCopyInviteLink(socketMode)}
              copied={copied}
              onOpenJoinDialog={() => setIsJoinDialogOpen(true)}
              showPartyCode={showPartyCode}
              onToggleRevealCode={() => handleToggleRevealCode(socketMode)}
              isCreatingOrJoining={isCreatingOrJoining}
            />
          </div>

          <div className="relative z-10 w-full max-w-xl shrink-0 pb-2 sm:pb-4">
            <LobbyLeftPanel
              questionMode={questionMode}
              setQuestionMode={setQuestionMode}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              isHost={isHost}
              party={party}
              opponent={opponent}
              onStartGame={handleStartGame}
              isStartingGame={isStartingGame}
              onLeaveParty={handleLeaveParty}
              timer={timer}
              setTimer={setTimer}
              maxNos={maxNos}
              setMaxNos={setMaxNos}
              maxGuesses={maxGuesses}
              setMaxGuesses={setMaxGuesses}
              questionCount={questionCount}
              setQuestionCount={setQuestionCount}
              showMoreOptions={showMoreOptions}
              setShowMoreOptions={setShowMoreOptions}
              myId={myId}
              userName={user?.name || savedUsername || "AGENT"}
              handleCreateParty={() => handleCreateParty(socketMode)}
              handleJoinPartyWithCode={handleJoinPartyWithCode}
              handleKickGuest={() => handleKickGuest(opponent?.id)}
              isCreatingOrJoining={isCreatingOrJoining}
              showPartyCode={showPartyCode}
              onToggleRevealCode={() => handleToggleRevealCode(socketMode)}
              handleCopyCode={() => handleCopyCode(socketMode)}
              copied={copied}
              onOpenInviteDialog={() => setIsInviteDialogOpen(true)}
            />
          </div>
        </div>
      )}

      <PartyChatOverlay className="bottom-6 left-6" />

      <InviteFriendsDialog
        isOpen={isInviteDialogOpen}
        onOpenChange={setIsInviteDialogOpen}
        friendsList={friendsList}
        partyId={party?.id ?? null}
        partyMemberIds={party?.members.map((m) => m.id) ?? []}
        onInviteFriend={(friend) => onInviteFriendToParty(friend, socketMode)}
      />

      <JoinPartyDialog
        isOpen={isJoinDialogOpen}
        onOpenChange={setIsJoinDialogOpen}
        onJoinParty={handleJoinPartyWithCode}
        isJoining={isCreatingOrJoining}
      />
    </div>
  );
}
