import { socket, clearCachedSocketToken } from "@/socket";
import { ClientEvents } from "@/socket/events";
import { usePartyStore } from "@/store/partyStore";
import { useGameStore } from "@/store/gameStore";
import { useCalloutsStore } from "@/store/calloutsStore";
import { useThirdWheelStore } from "@/store/thirdWheelStore";
import { useInviteStore } from "@/store/inviteStore";
import { useAuthStore } from "@/store/authStore";
import { usePresenceStore, normalizePresenceStatus } from "@/store/presenceStore";
import { useFriendStore } from "@/store/friendStore";
import { useTempResultStore } from "@/store/tempResultStore";
import { Party } from "@/types/party";
import { GuessAgentGameDTO } from "@/types/game";
import { CalloutsGameDTO } from "@/types/callouts";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { DEFAULT_AVATARS } from "@/consts";
import { markGameCompleted } from "@/lib/feedbackTrigger";
import { toast } from "sonner";

let lastHeartbeatSentAt = 0;
const HEARTBEAT_INTERVAL_MS = 30000;

export function sendHeartbeat(force = false) {
  const now = Date.now();
  if (!force && now - lastHeartbeatSentAt < HEARTBEAT_INTERVAL_MS) {
    return;
  }
  if (socket.connected) {
    lastHeartbeatSentAt = now;
    socket.emit(ClientEvents.PLAYER_HEARTBEAT);
  }
}

export function handlePartySync(syncedParty: Party | null) {
  if (!syncedParty) {
    usePartyStore.getState().clearParty();
    return;
  }
  usePartyStore.getState().setParty(syncedParty);
}

export function handlePartyChatSync(data: { userId: string; message: string }) {
  if (!data || !data.message) return;
  const currentUserId = useAuthStore.getState().user?.id;
  const isMe = data.userId === currentUserId;
  const currentParty = usePartyStore.getState().party;
  const member = currentParty?.members.find((m) => m.id === data.userId);

  const senderName = isMe
    ? useAuthStore.getState().user?.name || "YOU"
    : member?.name || "Player";

  usePartyStore.getState().addPartyMessage({
    id: crypto.randomUUID(),
    sender: senderName,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    text: data.message,
    colorClass: isMe ? "text-[#3CF2C4]" : "text-[#8C7BFF]",
    avatar:
      (isMe ? useAuthStore.getState().user?.image : member?.image) ||
      (isMe ? DEFAULT_AVATARS.GUEST : DEFAULT_AVATARS.USER),
  });
}

export function handlePartyInviteSync(data: {
  partyId: string;
  inviterId?: string;
  otherPlayerId?: string;
  status: "PENDING" | "DECLINED";
}) {
  if (!data || !data.partyId) return;

  const { partyId, inviterId, otherPlayerId, status } = data;

  if (status === "DECLINED") {
    useInviteStore.getState().setLastDeclinedInvite({
      otherPlayerId: otherPlayerId || inviterId || "",
      partyId,
      roomId: partyId,
      timestamp: Date.now(),
    });
    return;
  }

  if (status === "PENDING" && inviterId) {
    const id = `inv-${inviterId}-${partyId}`;
    useInviteStore.getState().addIncomingInvite({
      id,
      inviteId: id,
      partyId,
      roomId: partyId,
      sender: {
        id: inviterId,
        name: "Player",
        avatar: DEFAULT_AVATARS.USER,
      },
      sentAt: Date.now(),
    });
  }
}

export function handleGameSync(
  syncedGame: GuessAgentGameDTO | CalloutsGameDTO | ThirdWheelGameDTO | null,
  context: { pathname: string; router: { push: (path: string) => void } }
) {
  if (
    syncedGame &&
    typeof syncedGame === "object" &&
    "mode" in syncedGame &&
    syncedGame.mode === "THIRD_WHEEL"
  ) {
    useGameStore.getState().clearGame();
    useCalloutsStore.getState().clearGame();
    useThirdWheelStore.getState().setGame(syncedGame);
    if (syncedGame.status === "FINISHED") {
      markGameCompleted();
    } else if (
      syncedGame.status === "WAITING" ||
      syncedGame.status === "STARTING" ||
      syncedGame.status === "PLAYING"
    ) {
      useTempResultStore.getState().clearTempResultGame();
      if (context.pathname !== "/p/third-wheel") {
        context.router.push("/p/third-wheel");
      }
    }
    return;
  }

  if (
    syncedGame &&
    typeof syncedGame === "object" &&
    "mode" in syncedGame &&
    syncedGame.mode === "CALLOUTS"
  ) {
    useGameStore.getState().clearGame();
    useThirdWheelStore.getState().clearGame();
    useCalloutsStore.getState().setGame(syncedGame);
    if (syncedGame.status === "FINISHED") {
      markGameCompleted();
    } else if (
      syncedGame.status === "WAITING" ||
      syncedGame.status === "STARTING" ||
      syncedGame.status === "PLAYING"
    ) {
      useTempResultStore.getState().clearTempResultGame();
      if (context.pathname !== "/p/callouts") {
        context.router.push("/p/callouts");
      }
    }
    return;
  }

  if (!syncedGame || (typeof syncedGame === "object" && !syncedGame.id)) {
    const isFinished =
      useGameStore.getState().game?.status === "FINISHED" ||
      useCalloutsStore.getState().game?.status === "FINISHED" ||
      useThirdWheelStore.getState().game?.status === "FINISHED" ||
      (!useGameStore.getState().game &&
        useTempResultStore.getState().tempResultGame?.status === "FINISHED");

    if (!isFinished) {
      useGameStore.getState().clearGame();
      useCalloutsStore.getState().clearGame();
      useThirdWheelStore.getState().clearGame();
      if (context.pathname.startsWith("/p/")) {
        toast.error("Game not found. Redirecting to lobby.");
        context.router.push("/lobby");
      }
    }
    return;
  }

  const guessGame = syncedGame as GuessAgentGameDTO;

  if (guessGame.status === "FINISHED") {
    markGameCompleted();
    useTempResultStore.getState().setTempResultGame(guessGame);
  } else if (
    guessGame.status === "STARTING" ||
    guessGame.status === "PLAYING" ||
    guessGame.status === "WAITING"
  ) {
    useTempResultStore.getState().clearTempResultGame();
  }

  const currentUserId = useAuthStore.getState().user?.id;
  if (typeof window !== "undefined" && guessGame?.id) {
    const me =
      (currentUserId
        ? guessGame.players?.find((p) => p.id === currentUserId)
        : undefined) ||
      (guessGame.status !== "FINISHED"
        ? guessGame.players?.find(
            (p) => p.state && p.state.secretAgent !== null
          )
        : undefined);

    if (me) {
      sessionStorage.setItem(`my_player_id_${guessGame.id}`, me.id);
      if (me.state?.secretAgent) {
        sessionStorage.setItem(
          `secret_agent_${guessGame.id}`,
          me.state.secretAgent
        );
      }
    }
  }

  useCalloutsStore.getState().clearGame();
  useThirdWheelStore.getState().clearGame();
  useGameStore.getState().setGame(guessGame);

  if (
    (guessGame.status === "STARTING" || guessGame.status === "PLAYING") &&
    context.pathname !== "/p/guess-agent"
  ) {
    context.router.push("/p/guess-agent");
  }
}

let playerNotFoundRetries = 0;
let lastPlayerNotFoundAt = 0;

export function handleSocketError(
  err: any,
  context?: { pathname?: string }
) {
  if (
    err?.message === "Player is not in a game" ||
    err?.errorCode === "PLAYER_NOT_IN_GAME"
  ) {
    return;
  }
  if (err?.message === "Player not found") {
    const now = Date.now();
    if (now - lastPlayerNotFoundAt > 30_000) {
      playerNotFoundRetries = 0;
    }
    lastPlayerNotFoundAt = now;
    playerNotFoundRetries += 1;
    clearCachedSocketToken();
    if (playerNotFoundRetries <= 2) {
      socket.disconnect();
      socket.connect();
    } else {
      toast.error("Session expired. Please refresh the page.");
    }
    return;
  }
  if (
    err?.errorCode === "USER_NOT_IN_PARTY" ||
    err?.message === "User not in party"
  ) {
    usePartyStore.getState().clearParty();
    toast.error(err.message);
    return;
  }
  if (err?.message === "Game not found") {
    const isFinished =
      useGameStore.getState().game?.status === "FINISHED" ||
      useCalloutsStore.getState().game?.status === "FINISHED" ||
      useThirdWheelStore.getState().game?.status === "FINISHED" ||
      useTempResultStore.getState().tempResultGame?.status === "FINISHED";
    if (!isFinished) {
      useGameStore.getState().clearGame();
      useCalloutsStore.getState().clearGame();
      useThirdWheelStore.getState().clearGame();
      if (context?.pathname?.startsWith("/p/")) {
        toast.error(err.message);
      }
    }
    return;
  }
  toast.error(err?.message || "An error occurred");
}

export function handleFriendsSync(data: any) {
  if (!data) return;

  let friendsArr: any[] = [];
  let requestsObj: any = null;

  if (Array.isArray(data)) {
    friendsArr = data;
  } else if (Array.isArray(data.friends)) {
    friendsArr = data.friends;
    requestsObj = data.requests;
  } else if (data.friends && typeof data.friends === "object") {
    friendsArr = Array.isArray(data.friends.friends)
      ? data.friends.friends
      : [];
    requestsObj = data.friends.requests;
  }

  if (friendsArr.length > 0) {
    usePresenceStore.getState().setFriendsPresence(
      friendsArr.map((f: any) => ({
        userId: f.id || f.userId,
        status: f.status !== undefined ? f.status : f.online,
      }))
    );
  }

  const friends = friendsArr.map((f: any) => {
    const friendId = f.id || f.userId;
    const status = normalizePresenceStatus(
      f.status !== undefined ? f.status : f.online
    );
    return {
      id: friendId,
      name: f.name || "Player",
      username: f.username
        ? f.username.startsWith("@")
          ? f.username
          : `@${f.username}`
        : undefined,
      avatar: f.image || DEFAULT_AVATARS.USER,
      status,
      activity:
        status === "ingame"
          ? "In Match"
          : status === "online"
          ? "In Lobby"
          : "Offline",
    };
  });

  const incoming = (requestsObj?.incoming || []).map((r: any) => ({
    id: r.id || r.userId,
    name: r.name || "Player",
    username: r.username
      ? r.username.startsWith("@")
        ? r.username
        : `@${r.username}`
      : undefined,
    avatar: r.image || DEFAULT_AVATARS.OPPONENT,
    type: "incoming" as const,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : undefined,
  }));

  const outgoing = (requestsObj?.outgoing || []).map((r: any) => ({
    id: r.id || r.userId,
    name: r.name || "Player",
    username: r.username
      ? r.username.startsWith("@")
        ? r.username
        : `@${r.username}`
      : undefined,
    avatar: r.image || DEFAULT_AVATARS.GUEST,
    type: "outgoing" as const,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : undefined,
  }));

  useFriendStore.getState().setInitialFriendsData({
    friends,
    requests: [...incoming, ...outgoing],
  });
}

export function handleFriendPresence(data: any) {
  const userId = data?.userId || data?.id || data?.friendId;
  if (userId) {
    const rawStatus = data?.status !== undefined ? data.status : data?.online;
    const normalized = normalizePresenceStatus(rawStatus);
    usePresenceStore.getState().setSinglePresence(userId, normalized);

    const initial = useFriendStore.getState().initialFriendsData;
    if (initial && Array.isArray(initial.friends)) {
      const updatedFriends = initial.friends.map((f) =>
        f.id === userId
          ? {
              ...f,
              status: normalized,
              activity:
                normalized === "ingame"
                  ? "In Match"
                  : normalized === "online"
                  ? "In Lobby"
                  : "Offline",
            }
          : f
      );
      useFriendStore.getState().setInitialFriendsData({
        ...initial,
        friends: updatedFriends,
      });
    }
  }
}

export function handleFriendRequest(data: any) {
  const userId = data?.id || data?.requesterId || data?.userId;
  if (userId) {
    const requester =
      data?.requester ||
      (data?.name
        ? {
            id: userId,
            name: data.name,
            username: data.username,
            avatar: data.image || data.avatar,
          }
        : undefined);

    useFriendStore.getState().triggerFriendSync({
      type: "request_received",
      userId,
      requester,
    });
  }
}

export function handleFriendRequestAccepted(data: {
  userId?: string;
  accepterId?: string;
}) {
  const targetUserId = data?.userId || data?.accepterId;
  if (targetUserId) {
    useFriendStore.getState().triggerFriendSync({
      type: "request_accepted",
      userId: targetUserId,
    });
    usePresenceStore.getState().setSinglePresence(targetUserId, true);

    const initial = useFriendStore.getState().initialFriendsData;
    if (initial) {
      useFriendStore.getState().setInitialFriendsData({
        friends: initial.friends,
        requests: initial.requests.filter((r) => r.id !== targetUserId),
      });
    }
  }
}

export function handleFriendRequestDeclined(data: {
  userId?: string;
  declinerId?: string;
}) {
  const targetUserId = data?.userId || data?.declinerId;
  if (targetUserId) {
    useFriendStore.getState().triggerFriendSync({
      type: "request_declined",
      userId: targetUserId,
    });

    const initial = useFriendStore.getState().initialFriendsData;
    if (initial) {
      useFriendStore.getState().setInitialFriendsData({
        friends: initial.friends,
        requests: initial.requests.filter((r) => r.id !== targetUserId),
      });
    }
  }
}

export function handleOpponentDisconnected(data: {
  playerName?: string;
  reconnectWindowMs?: number;
}) {
  const seconds = Math.round((data?.reconnectWindowMs ?? 60000) / 1000);
  toast.warning(
    `${data?.playerName ?? "Opponent"} disconnected. They have ${seconds}s to reconnect or you win.`,
    { duration: seconds * 1000, closeButton: true }
  );
}
