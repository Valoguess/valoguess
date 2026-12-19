"use client";

import { Party, PartyMember } from "@/types/party";
import { useAuthStore } from "@/store/authStore";
import { getAgentBannerPath } from "@/consts";
import { PlayerPodiumCard } from "./PlayerPodiumCard";

interface LobbyCenterSlotsProps {
  party: Party | null;
  me: { id: string; name: string } | null;
  opponent?: PartyMember | null;
  isHost: boolean;
  savedUsername: string;
  handleKickGuest: () => void;
  onOpenInviteDialog: () => void;
  onCopyCode?: () => void;
  onCopyLink?: () => void;
  copied?: boolean;
  onOpenJoinDialog?: () => void;
  showPartyCode?: boolean;
  onToggleRevealCode?: () => void;
  isCreatingOrJoining?: boolean;
}

export function LobbyCenterSlots({
  party,
  me,
  opponent,
  isHost,
  savedUsername,
  handleKickGuest,
  onOpenInviteDialog,
  onCopyCode,
  onCopyLink,
  copied = false,
  onOpenJoinDialog,
  showPartyCode = false,
  onToggleRevealCode,
  isCreatingOrJoining = false,
}: LobbyCenterSlotsProps) {
  const { user } = useAuthStore();
  const myBanner = getAgentBannerPath(user?.banner || "chamber");
  const oppBanner = getAgentBannerPath((opponent as any)?.banner || "jett");

  const myName = me?.name || savedUsername || user?.name || "AGENT";
  const myRole = isHost ? "HOST" : "PLAYER";
  const mySubtitle = isHost ? "Party Leader" : "Challenger";

  const oppName = opponent?.name || "PLAYER 2";
  const oppRole = !isHost ? "HOST" : "PLAYER";
  const oppSubtitle = !isHost ? "Party Leader" : "Challenger";

  return (
    <div className="flex-1 w-full flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7 h-full max-h-[500px] max-w-3xl px-2">
      <PlayerPodiumCard
        isMe
        isHost={isHost}
        name={myName}
        role={myRole}
        subtitle={mySubtitle}
        bannerPath={myBanner}
      />

      <div className="flex flex-col items-center justify-center shrink-0">
        <span className="h-11 w-11 rounded-full border-2 border-vg-line-strong bg-vg-surface flex items-center justify-center font-display text-sm font-black text-vg-ink-soft shadow-[0_3px_0_var(--vg-edge)] select-none">
          vs
        </span>
      </div>

      {opponent ? (
        <PlayerPodiumCard
          isHost={!isHost}
          name={oppName}
          role={oppRole}
          subtitle={oppSubtitle}
          bannerPath={oppBanner}
          canKick={isHost}
          onKick={handleKickGuest}
        />
      ) : (
        <PlayerPodiumCard
          isVacant
          partyCode={party?.id}
          showPartyCode={showPartyCode}
          onToggleRevealCode={onToggleRevealCode}
          onOpenInvite={onOpenInviteDialog}
          onCopyCode={onCopyCode}
          onCopyLink={onCopyLink}
          copied={copied}
          onOpenJoinDialog={onOpenJoinDialog}
          isCreatingOrJoining={isCreatingOrJoining}
        />
      )}
    </div>
  );
}
