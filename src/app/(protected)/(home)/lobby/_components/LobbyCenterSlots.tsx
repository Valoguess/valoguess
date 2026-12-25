"use client";

import { Party, PartyMember } from "@/types/party";
import { useAuthStore } from "@/store/authStore";
import { getPlayerBanner } from "@/consts";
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
  const myBanner = getPlayerBanner(user?.banner);
  const oppBanner = getPlayerBanner(opponent?.banner || "aimbot");

  const myName = me?.name || savedUsername || user?.name || "AGENT";
  const myRole = isHost ? "HOST" : "PLAYER";
  const mySubtitle = isHost ? "Party Leader" : "Challenger";
  const myTagline = user?.tagline?.trim() || undefined;

  const oppName = opponent?.name || "PLAYER 2";
  const oppRole = !isHost ? "HOST" : "PLAYER";
  const oppSubtitle = !isHost ? "Party Leader" : "Challenger";
  const oppTagline = opponent?.tagline?.trim() || undefined;

  const myWins = me?.id ? party?.seriesScore?.[me.id] ?? 0 : 0;
  const oppWins = opponent?.id ? party?.seriesScore?.[opponent.id] ?? 0 : 0;
  const hasSeriesScore = Boolean(opponent && (myWins > 0 || oppWins > 0));

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-7 sm:flex-1 sm:h-full sm:max-h-[520px] max-w-3xl px-0 sm:px-2">
      <PlayerPodiumCard
        isMe
        isHost={isHost}
        name={myName}
        role={myRole}
        subtitle={mySubtitle}
        tagline={myTagline}
        bannerPath={myBanner.largePath}
        bannerWidePath={myBanner.widePath}
        bannerCardPath={myBanner.cardPath}
        avatarUrl={user?.image}
      />

      <div className="flex flex-col items-center justify-center gap-2 shrink-0">
        <span className="h-9 w-9 sm:h-11 sm:w-11 rounded-full border-2 border-vg-line-strong bg-vg-surface flex items-center justify-center font-display text-xs sm:text-sm font-black text-vg-ink-soft shadow-[0_3px_0_var(--vg-edge)] select-none">
          vs
        </span>
        {hasSeriesScore && (
          <span
            className="px-2.5 py-0.5 rounded-full bg-vg-surface border border-vg-line-strong text-[11px] font-mono font-bold text-vg-ink tabular-nums shadow-[0_1px_0_var(--vg-edge)]"
            title="Session series score"
          >
            {myWins} – {oppWins}
          </span>
        )}
      </div>

      {opponent ? (
        <PlayerPodiumCard
          isHost={!isHost}
          name={oppName}
          role={oppRole}
          subtitle={oppSubtitle}
          tagline={oppTagline}
          bannerPath={oppBanner.largePath}
          bannerWidePath={oppBanner.widePath}
          bannerCardPath={oppBanner.cardPath}
          avatarUrl={opponent?.image}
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
