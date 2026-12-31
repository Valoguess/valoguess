import { socket } from "@/socket";
import { ClientEvents } from "@/socket/events";
import { GuessAgentSettings } from "@/types/game";
import {
  CalloutsRole,
  CalloutsSettings,
  CalloutsTeam,
} from "@/types/callouts";
import {
  AddThirdWheelClueInput,
  ThirdWheelSettings,
} from "@/types/thirdWheel";

// ==== PLAYER EVENTS ====

export function sendPlayerHeartbeat() {
  socket.emit(ClientEvents.PLAYER_HEARTBEAT);
}

export function updatePlayerName(name: string) {
  socket.emit(ClientEvents.PLAYER_UPDATE_NAME, { name: name.trim() });
}

// ==== FRIEND EVENTS ====

export function sendFriendRequestSocket(receiverId: string) {
  socket.emit(ClientEvents.FRIEND_REQUEST_SEND, { receiverId });
}

export function acceptFriendRequestSocket(requesterId: string) {
  socket.emit(ClientEvents.FRIEND_REQUEST_ACCEPT, { requesterId });
}

export function declineFriendRequestSocket(requesterId: string) {
  socket.emit(ClientEvents.FRIEND_REQUEST_DECLINE, { requesterId });
}

// ==== PARTY EVENTS ====

export function createParty(
  selectedMode?: "GUESS_AGENT" | "CALLOUTS" | "THIRD_WHEEL",
) {
  socket.emit(ClientEvents.PARTY_CREATE, { selectedMode });
}

export function leaveParty() {
  socket.emit(ClientEvents.PARTY_LEAVE);
}

export function sendInviteToParty(invitedPlayerId: string) {
  socket.emit(ClientEvents.PARTY_INVITE_SEND, { invitedPlayerId });
}

export function acceptInviteToParty(partyId: string) {
  socket.emit(ClientEvents.PARTY_INVITE_ACCEPT, { partyId });
}

export function declineInviteToParty(partyId: string, inviterId: string) {
  socket.emit(ClientEvents.PARTY_INVITE_DECLINE, { partyId, inviterId });
}

export function kickPlayerFromParty(
  kickedPlayerId: string,
) {
  socket.emit(ClientEvents.PARTY_KICK, { kickedPlayerId });
}

export function setPartyMode(
  mode: "GUESS_AGENT" | "CALLOUTS" | "THIRD_WHEEL",
) {
  socket.emit(ClientEvents.PARTY_SET_MODE, { mode });
}

export function sendMessageToParty(message: string) {
  socket.emit(ClientEvents.PARTY_CHAT, {message});
}

// ==== GAME EVENTS ====

export function createGame(
  settings: GuessAgentSettings,
  mode: "GUESS_AGENT" = "GUESS_AGENT",
) {
  const questionMode = settings.questionMode ?? "PRESET";
  const rawMaxNos = Number(settings.maxNos);
  const rawMaxGuesses = Number(settings.maxGuesses);
  const rawQuestionCount = Number(settings.questionCount);
  const rawTimer = Number(settings.timePerRound);

  const isInfiniteTimer =
    questionMode === "FREEFORM" ||
    !Number.isFinite(rawTimer) ||
    rawTimer <= 0 ||
    rawTimer >= 999999;

  const maxNos = !Number.isFinite(rawMaxNos)
    ? 5
    : rawMaxNos === -1
      ? -1
      : Math.max(0, Math.floor(rawMaxNos));

  const maxGuesses = !Number.isFinite(rawMaxGuesses)
    ? 1
    : rawMaxGuesses === -1
      ? -1
      : Math.max(1, Math.floor(rawMaxGuesses));

  const questionCount =
    questionMode === "FREEFORM"
      ? 0
      : !Number.isFinite(rawQuestionCount)
        ? 15
        : Math.max(1, Math.floor(rawQuestionCount));

  const cleanSettings = {
    questionMode,
    difficulty: settings.difficulty ?? "BALANCED",
    maxNos,
    maxGuesses,
    questionCount,
    timePerRound: isInfiniteTimer ? -1 : Math.floor(rawTimer),
  };
  socket.emit(ClientEvents.GAME_CREATE, { mode, settings: cleanSettings });
}

export function startGame() {
  socket.emit(ClientEvents.GAME_START);
}

export function leaveGame() {
  socket.emit(ClientEvents.GAME_LEAVE);
}

export function requestRematch() {
  socket.emit(ClientEvents.GAME_REMATCH);
}

// ==== GUESS AGENT SPECIFIC GAME EVENTS ====

export function consumeNo() {
  socket.emit(ClientEvents.CONSUME_NO);
}

export function askQuestion(questionId: string) {
  socket.emit(ClientEvents.QUESTION_ASK, { questionId });
}

export function answerQuestion(answer: "YES" | "NO" | "yes" | "no") {
  const normalizedAnswer = answer.toUpperCase() as "YES" | "NO";
  socket.emit(ClientEvents.QUESTION_ANSWER, { answer: normalizedAnswer });
}

export function submitGuess(guess: string) {
  socket.emit(ClientEvents.GUESS_SUBMIT, { guess });
}

// ==== CALLOUTS SPECIFIC GAME EVENTS ====

export function createCalloutsGame(settings: CalloutsSettings) {
  socket.emit(ClientEvents.GAME_CREATE, {
    mode: "CALLOUTS",
    settings: {
      categories: settings.categories,
      turnTimeSec: settings.turnTimeSec,
    },
  });
}

export function setCalloutsTeam(
  team: CalloutsTeam,
  role: CalloutsRole,
  targetPlayerId?: string,
) {
  socket.emit(ClientEvents.CALLOUTS_SET_TEAM, {
    team,
    role,
    ...(targetPlayerId && { targetPlayerId }),
  });
}

export function randomizeCalloutsTeams() {
  socket.emit(ClientEvents.CALLOUTS_RANDOMIZE_TEAMS);
}

export function giveCalloutsClue(word: string, count: number) {
  socket.emit(ClientEvents.CALLOUTS_GIVE_CLUE, {
    word: word.trim(),
    count,
  });
}

export function toggleCalloutsCardMark(cardIndex: number, turnNumber?: number) {
  socket.emit(ClientEvents.CALLOUTS_TOGGLE_MARK, {
    cardIndex,
    ...(turnNumber != null && { turnNumber }),
  });
}

export function revealCalloutsCard(cardIndex: number, turnNumber?: number) {
  socket.emit(ClientEvents.CALLOUTS_REVEAL_CARD, {
    cardIndex,
    ...(turnNumber != null && { turnNumber }),
  });
}

export function endCalloutsTurn(turnNumber?: number) {
  socket.emit(ClientEvents.CALLOUTS_END_TURN, {
    ...(turnNumber != null && { turnNumber }),
  });
}

export function createThirdWheelGame(settings: ThirdWheelSettings) {
  socket.emit(ClientEvents.GAME_CREATE, {
    mode: "THIRD_WHEEL",
    settings,
  });
}

export function pickThirdWheelAgent(agentId: string) {
  socket.emit(ClientEvents.THIRD_WHEEL_PICK_AGENT, { agentId });
}

export function addThirdWheelClue(input: AddThirdWheelClueInput) {
  if (input.kind === "PRESET") {
    socket.emit(ClientEvents.THIRD_WHEEL_ADD_CLUE, {
      kind: "PRESET",
      questionId: input.questionId,
      answer: input.answer,
    });
    return;
  }

  socket.emit(ClientEvents.THIRD_WHEEL_ADD_CLUE, {
    kind: "CUSTOM",
    text: input.text.trim(),
    answer: input.answer ?? "HINT",
  });
}

export function submitThirdWheelGuess(agentId: string) {
  socket.emit(ClientEvents.THIRD_WHEEL_GUESS, { agentId });
}

export function passThirdWheelRound() {
  socket.emit(ClientEvents.THIRD_WHEEL_PASS);
}

export function requestThirdWheelClue() {
  socket.emit(ClientEvents.THIRD_WHEEL_REQUEST_CLUE);
}

export function advanceThirdWheelRound() {
  socket.emit(ClientEvents.THIRD_WHEEL_NEXT_ROUND);
}

// ==== AUTH EVENTS ====

export function refreshAuth(token: string) {
  socket.emit(ClientEvents.AUTH_REFRESH, token);
}