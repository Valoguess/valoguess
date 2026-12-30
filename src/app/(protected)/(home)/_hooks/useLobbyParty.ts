import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Party } from "@/types/party";
import { Friend } from "@/types/friends";
import { usePartyStore } from "@/store/partyStore";
import { useGameStore } from "@/store/gameStore";
import { useCalloutsStore } from "@/store/calloutsStore";
import { useThirdWheelStore } from "@/store/thirdWheelStore";
import { useInviteStore } from "@/store/inviteStore";
import { socket } from "@/socket";
import {
  createParty,
  leaveParty,
  kickPlayerFromParty,
  sendInviteToParty,
  acceptInviteToParty,
  declineInviteToParty,
} from "@/socket/emitter";
import { toast } from "sonner";

type PartyGameMode = "GUESS_AGENT" | "THIRD_WHEEL" | "CALLOUTS";

function normalizePartyMode(mode?: PartyGameMode): PartyGameMode | undefined {
  return mode === "CALLOUTS" || mode === "THIRD_WHEEL" || mode === "GUESS_AGENT"
    ? mode
    : undefined;
}

interface UseLobbyPartyProps {
  party: Party | null;
  friendsList: Friend[];
}

export function useLobbyParty({ party, friendsList }: UseLobbyPartyProps) {
  const clearParty = usePartyStore((s) => s.clearParty);
  const clearGame = useGameStore((s) => s.clearGame);
  const incomingInvites = useInviteStore((s) => s.incomingInvites);
  const lastDeclinedInvite = useInviteStore((s) => s.lastDeclinedInvite);
  const removeIncomingInvite = useInviteStore((s) => s.removeIncomingInvite);

  const [partyInput, setPartyInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [showPartyCode, setShowPartyCode] = useState(false);
  const [isCreatingOrJoining, setIsCreatingOrJoining] = useState(false);

  const pendingCopyRef = useRef(false);
  const pendingCopyLinkRef = useRef(false);
  const pendingRevealRef = useRef(false);
  const pendingInviteRef = useRef<string | null>(null);
  const autoJoinedCodeRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const rawPartyCode = params.get("party");
    if (!rawPartyCode) return;

    const cleanCode = rawPartyCode.trim().replace(/^#/, "").toLowerCase();
    if (!cleanCode || autoJoinedCodeRef.current === cleanCode) return;
    autoJoinedCodeRef.current = cleanCode;

    const clearQueryParam = () => {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete("party");
      window.history.replaceState({}, "", `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
    };

    const attemptJoin = () => {
      if (party?.id === cleanCode) {
        clearQueryParam();
        return;
      }
      setIsCreatingOrJoining(true);
      acceptInviteToParty(cleanCode);
      clearQueryParam();
    };

    if (socket.connected) {
      attemptJoin();
      return;
    }

    socket.once("connect", attemptJoin);
    return () => {
      socket.off("connect", attemptJoin);
    };
  }, [party?.id]);

  useEffect(() => {
    if (party?.id) {
      setIsCreatingOrJoining(false);

      if (pendingRevealRef.current) {
        pendingRevealRef.current = false;
        setShowPartyCode(true);
        toast.success(`Party created! Code #${party.id} revealed.`);
      }

      if (pendingCopyRef.current) {
        pendingCopyRef.current = false;
        navigator.clipboard.writeText(party.id);
        setCopied(true);
        toast.success("Party created! Code copied to clipboard.");
        setTimeout(() => setCopied(false), 2000);
      }

      if (pendingCopyLinkRef.current) {
        pendingCopyLinkRef.current = false;
        const link = `${window.location.origin}/r/${encodeURIComponent(party.id)}`;
        navigator.clipboard.writeText(link);
        setCopied(true);
        toast.success("Party created! Invite link copied to clipboard.");
        setTimeout(() => setCopied(false), 2000);
      }

      if (pendingInviteRef.current) {
        const friendId = pendingInviteRef.current;
        pendingInviteRef.current = null;
        sendInviteToParty(friendId);
        const friend = friendsList.find((f) => f.id === friendId);
        toast.success(`Party invite sent to ${friend?.name || "friend"}!`);
      }
    }
  }, [party?.id, friendsList]);

  useEffect(() => {
    if (!lastDeclinedInvite) return;
    const { otherPlayerId } = lastDeclinedInvite;
    const friend = friendsList.find((f) => f.id === otherPlayerId);
    const friendName = friend?.name || "Friend";
    toast.warning(`${friendName} declined the party invite.`);
    useInviteStore.getState().setLastDeclinedInvite(null);
  }, [lastDeclinedInvite, friendsList]);

  const enrichedIncomingInvites = useMemo(() => {
    return incomingInvites.map((inv) => {
      const matched = friendsList.find((f) => f.id === inv.sender.id);
      if (matched) {
        return {
          ...inv,
          sender: {
            ...inv.sender,
            name: matched.name,
            username: matched.username,
            avatar: matched.avatar,
          },
        };
      }
      return inv;
    });
  }, [incomingInvites, friendsList]);

  const handleCreateParty = useCallback((selectedMode?: PartyGameMode) => {
    setIsCreatingOrJoining(true);
    createParty(normalizePartyMode(selectedMode));
  }, []);

  const handleJoinParty = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const clean = partyInput.trim().replace(/^#/, "").toLowerCase();
    if (!clean) return;
    setIsCreatingOrJoining(true);
    acceptInviteToParty(clean);
  }, [partyInput]);

  const handleJoinPartyWithCode = useCallback((code: string) => {
    const clean = code.trim().replace(/^#/, "").toLowerCase();
    if (!clean) return;
    setIsCreatingOrJoining(true);
    acceptInviteToParty(clean);
  }, []);

  const handleKickGuest = useCallback((opponentId?: string) => {
    if (opponentId) {
      kickPlayerFromParty(opponentId);
    }
  }, []);

  const handleLeaveParty = useCallback(() => {
    leaveParty();
    clearParty();
    clearGame();
    useCalloutsStore.getState().clearGame();
    useThirdWheelStore.getState().clearGame();
    setIsCreatingOrJoining(false);
    setShowPartyCode(false);
    pendingCopyRef.current = false;
    pendingCopyLinkRef.current = false;
    pendingRevealRef.current = false;
    pendingInviteRef.current = null;
  }, [clearParty, clearGame]);

  const handleToggleRevealCode = useCallback((selectedMode?: PartyGameMode) => {
    if (showPartyCode) {
      setShowPartyCode(false);
      return;
    }
    if (!party?.id) {
      pendingRevealRef.current = true;
      setIsCreatingOrJoining(true);
      createParty(normalizePartyMode(selectedMode));
      return;
    }
    setShowPartyCode(true);
  }, [showPartyCode, party?.id]);

  const handleCopyCode = useCallback((selectedMode?: PartyGameMode) => {
    if (!party?.id) {
      pendingCopyRef.current = true;
      setIsCreatingOrJoining(true);
      createParty(normalizePartyMode(selectedMode));
      return;
    }
    navigator.clipboard.writeText(party.id);
    setCopied(true);
    toast.success("Party code copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }, [party?.id]);

  const getPartyInviteUrl = useCallback(() => {
    if (!party?.id || typeof window === "undefined") return null;
    return `${window.location.origin}/r/${encodeURIComponent(party.id)}`;
  }, [party?.id]);

  const handleCopyInviteLink = useCallback((selectedMode?: PartyGameMode) => {
    if (!party?.id) {
      pendingCopyLinkRef.current = true;
      setIsCreatingOrJoining(true);
      createParty(normalizePartyMode(selectedMode));
      return;
    }
    const link = `${window.location.origin}/r/${encodeURIComponent(party.id)}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("Invite link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }, [party?.id]);

  const onInviteFriendToParty = useCallback((friend: Friend, selectedMode?: PartyGameMode) => {
    if (!party?.id) {
      pendingInviteRef.current = friend.id;
      setIsCreatingOrJoining(true);
      createParty(normalizePartyMode(selectedMode));
      return;
    }
    sendInviteToParty(friend.id);
    toast.success(`Party invite sent to ${friend.name}!`);
  }, [party?.id]);

  const handleAcceptPartyInvite = useCallback((inviteId: string, incomingPartyId: string) => {
    setIsCreatingOrJoining(true);
    acceptInviteToParty(incomingPartyId);
    removeIncomingInvite(inviteId, incomingPartyId);
  }, [removeIncomingInvite]);

  const handleDeclinePartyInvite = useCallback((inviteId: string) => {
    const invite = incomingInvites.find((i) => i.id === inviteId);
    const targetPartyId = invite?.partyId || invite?.roomId;
    if (targetPartyId && invite?.sender?.id) {
      declineInviteToParty(targetPartyId, invite.sender.id);
    }
    removeIncomingInvite(inviteId);
  }, [incomingInvites, removeIncomingInvite]);

  return {
    partyInput,
    setPartyInput,
    copied,
    showPartyCode,
    setShowPartyCode,
    handleToggleRevealCode,
    isCreatingOrJoining,
    enrichedIncomingInvites,
    handleCreateParty,
    handleJoinParty,
    handleJoinPartyWithCode,
    handleKickGuest,
    handleLeaveParty,
    handleCopyCode,
    getPartyInviteUrl,
    handleCopyInviteLink,
    onInviteFriendToParty,
    handleAcceptPartyInvite,
    handleDeclinePartyInvite,
  };
}
