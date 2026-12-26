"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Activity, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GameHeader } from "./_components/GameHeader";
import { SecretAgentCard } from "./_components/SecretAgentCard";
import { MobileSecretAgentBar } from "./_components/MobileSecretAgentBar";
import { QuestionPanel } from "./_components/QuestionPanel";
import { FreeformTurnPanel } from "./_components/FreeformTurnPanel";
import { AgentGrid } from "./_components/AgentGrid";
import { AgentGuessModal } from "./_components/AgentGuessModal";
import { ActivityFeed } from "./_components/ActivityFeed";
import { MatchIntroOverlay } from "./_components/MatchIntroOverlay";
import { MatchEndingOverlay } from "./_components/MatchEndingOverlay";
import { LeaveGameDialog } from "./_components/LeaveGameDialog";
import { PlayLoadingScreen } from "./_components/PlayLoadingScreen";
import { OpponentQuestionPrompt } from "./_components/OpponentQuestionPrompt";
import { PartyChatOverlay } from "@/components/chat/PartyChatOverlay";
import { useRoomTimer } from "@/hooks/useRoomTimer";
import { useGameStore } from "@/store/gameStore";
import { useTempResultStore } from "@/store/tempResultStore";
import { useAuthStore } from "@/store/authStore";
import { usePartyStore } from "@/store/partyStore";
import { usePlayState } from "./_hooks/usePlayState";
import { usePlaySocket } from "./_hooks/usePlaySocket";

function PlayContent() {
  const router = useRouter();
  const { game, hydrated: gameHydrated } = useGameStore();
  const { tempResultGame } = useTempResultStore();
  const { user } = useAuthStore();
  const { party } = usePartyStore();

  const [hasCompletedIntro, setHasCompletedIntro] = useState<boolean>(false);
  const [showGuessModal, setShowGuessModal] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showMobileActivity, setShowMobileActivity] = useState(false);
  const [eliminatedIds, setEliminatedIds] = useState<Set<string>>(new Set());

  const { timeLeft, formattedTime, isInfinite } = useRoomTimer({ game });

  const {
    myPlayer,
    opponentPlayer,
    isMyTurn,
    pendingQuestion,
    isOpponentAskingMe,
    isIWaitingForAnswer,
    isFreeform,
    turnOwner,
    secretAgentId,
    activeSecretAgent,
    gameQuestions,
    opponentQuestionObj,
    askedQuestionsMap,
    activity,
    currentRound,
    nosMax,
    userNosUsed,
    opponentNosUsed,
  } = usePlayState({ game, user });

  const {
    isAsking,
    isAnswering,
    isConsumingNo,
    handleAskQuestion,
    handleAnswerQuestion,
    handleConsumeNo,
    handleGuessConfirm,
    handleLeaveGame,
  } = usePlaySocket({
    game,
    myPlayer,
    isMyTurn,
    pendingQuestion,
    isOpponentAskingMe,
    isFreeform,
  });

  useEffect(() => {
    if (typeof window !== "undefined" && game?.id) {
      const seen = sessionStorage.getItem(`intro_seen_${game.id}`) === "true";
      if (seen && game.status === "PLAYING") {
        setHasCompletedIntro(true);
      }
    }
  }, [game?.id, game?.status]);

  useEffect(() => {
    if (game?.id) {
      setEliminatedIds(new Set());
    }
  }, [game?.id]);

  useEffect(() => {
    if (game?.status === "STARTING" || game?.status === "WAITING") {
      setHasCompletedIntro(false);
      setEliminatedIds(new Set());
    }
  }, [game?.status]);

  useEffect(() => {
    if (game?.status === "FINISHED") {
      useTempResultStore.getState().setTempResultGame(game);
    }
  }, [game]);

  useEffect(() => {
    if (
      game &&
      (game.status === "STARTING" ||
        game.status === "PLAYING" ||
        game.status === "WAITING")
    ) {
      useTempResultStore.getState().clearTempResultGame();
    }
  }, [game?.id, game?.status]);

  const finishedMatchGame =
    game?.status === "FINISHED"
      ? game
      : !game && tempResultGame?.status === "FINISHED"
      ? tempResultGame
      : null;

  useEffect(() => {
    if (!gameHydrated) return;
    if (!game) {
      if (tempResultGame?.status === "FINISHED") {
        return;
      }
      router.replace("/lobby");
    }
  }, [game, gameHydrated, router, tempResultGame]);

  const handleToggleEliminated = (id: string) => {
    setEliminatedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleResetEliminated = () => {
    setEliminatedIds(new Set());
  };

  if (finishedMatchGame) {
    const rawResult = (finishedMatchGame.state?.result ?? finishedMatchGame.result) as any;
    const resolvedWinnerId =
      rawResult?.winnerId ??
      rawResult?.winner ??
      (finishedMatchGame.state as any)?.winnerId ??
      (finishedMatchGame as any)?.winnerId ??
      null;

    const resultType = (
      typeof rawResult === "string"
        ? rawResult
        : rawResult?.result ?? (resolvedWinnerId ? "WIN" : "TIE")
    ).toUpperCase();

    const isTie = resultType === "TIE" || resultType === "DRAW";
    const myId = user?.id || myPlayer?.id;
    const isVictory = Boolean(
      !isTie &&
        resolvedWinnerId &&
        (resolvedWinnerId === myId || (myPlayer?.id && resolvedWinnerId === myPlayer.id))
    );

    const opponentMember =
      opponentPlayer ||
      (myPlayer?.id ? finishedMatchGame.players.find((p) => p.id !== myPlayer.id) : undefined) ||
      finishedMatchGame.players[1];

    const myAgentKey =
      secretAgentId ||
      myPlayer?.state?.secretAgent ||
      (typeof window !== "undefined" && finishedMatchGame.id
        ? sessionStorage.getItem(`secret_agent_${finishedMatchGame.id}`)
        : null);

    const oppAgentKey =
      opponentMember?.state?.secretAgent ||
      (myAgentKey && finishedMatchGame.players.length > 1
        ? finishedMatchGame.players.find((p) => p.state?.secretAgent && p.state.secretAgent !== myAgentKey)?.state?.secretAgent
        : null);

    return (
      <MatchEndingOverlay
        isVictory={isVictory}
        isTie={isTie}
        userName={myPlayer?.name || user?.name || "You"}
        opponentName={opponentMember?.name || "Opponent"}
        myAgentId={myAgentKey}
        oppAgentId={oppAgentKey}
        roundsPlayed={Math.max(
          1,
          Math.ceil((finishedMatchGame.state?.turnNumber ?? finishedMatchGame.turnNumber ?? 1) / 2)
        )}
        onComplete={() => {
          setEliminatedIds(new Set());
          useTempResultStore.getState().setTempResultGame(finishedMatchGame);
          router.replace("/game");
        }}
      />
    );
  }

  if (!gameHydrated || !game || !myPlayer) {
    return <PlayLoadingScreen label={!gameHydrated ? "Loading Game..." : "Returning to Lobby..."} />;
  }

  if (!hasCompletedIntro || game.status === "STARTING") {
    return (
      <MatchIntroOverlay
        secretAgentId={secretAgentId}
        userName={myPlayer.name || user?.name || "You"}
        opponentName={opponentPlayer?.name || "Opponent"}
        gameStatus={game.status}
        startingAt={game.startingAt}
        startingEndsAt={game.startingEndsAt}
        onComplete={() => {
          setHasCompletedIntro(true);
          if (game?.id) {
            sessionStorage.setItem(`intro_seen_${game.id}`, "true");
          }
        }}
      />
    );
  }

  const myPartyMember = party?.members.find(
    (m) => m.id === (myPlayer?.id ?? user?.id),
  );
  const oppPartyMember = party?.members.find(
    (m) => m.id === opponentPlayer?.id,
  );

  return (
    <main className="min-h-screen bg-tabletop text-vg-ink">
      <GameHeader
        turnOwner={turnOwner}
        userNosUsed={userNosUsed}
        opponentNosUsed={opponentNosUsed}
        userName={myPlayer?.name || user?.name || "You"}
        opponentName={opponentPlayer?.name || "Opponent"}
        userAvatar={user?.image || myPartyMember?.image || null}
        opponentAvatar={oppPartyMember?.image || null}
        nosMax={nosMax}
        round={currentRound}
        maxRounds={-1}
        onLeave={() => setShowLeaveModal(true)}
      />

      <div className="flex flex-col xl:grid xl:grid-cols-[300px_1fr_320px] gap-4 sm:gap-5 p-3 sm:p-5 md:p-6 pb-20 xl:pb-6 font-body max-w-[1800px] mx-auto">
        <div className="xl:hidden">
          <MobileSecretAgentBar
            agent={activeSecretAgent}
            time={isInfinite || timeLeft === -1 ? "∞" : formattedTime}
            round={currentRound}
            maxRounds={-1}
            yourTurn={isMyTurn}
            onLeaveGame={() => setShowLeaveModal(true)}
          />
        </div>

        <div className="hidden xl:flex flex-col gap-3">
          <SecretAgentCard
            agent={activeSecretAgent}
            time={isInfinite || timeLeft === -1 ? "∞" : formattedTime}
            round={currentRound}
            maxRounds={-1}
            yourTurn={isMyTurn}
          />
          <button
            type="button"
            onClick={() => setShowLeaveModal(true)}
            className="flex items-center justify-center gap-2 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] py-2.5 text-xs font-semibold text-vg-ink transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Leave game
          </button>
        </div>

        <div className="flex flex-col min-w-0">
          {isFreeform ? (
            <FreeformTurnPanel
              onConsumeNo={handleConsumeNo}
              onOpenGuessModal={() => setShowGuessModal(true)}
              opponentName={opponentPlayer?.name || "Opponent"}
              nosRemaining={myPlayer?.state?.nosRemaining ?? 0}
              guessesRemaining={myPlayer?.state?.guessesRemaining ?? 0}
              opponentNosRemaining={opponentPlayer?.state?.nosRemaining}
              opponentGuessesRemaining={opponentPlayer?.state?.guessesRemaining}
              isConsumingNo={isConsumingNo}
            />
          ) : (
            <>
              {!isOpponentAskingMe && (
                <>
                  {!isMyTurn && (
                    <div className="md:hidden flex items-center justify-between p-3 board-tray text-vg-ink mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="h-2.5 w-2.5 rounded-full bg-vg-brass animate-pulse shrink-0" />
                        <span className="text-xs font-semibold truncate">
                          {isAsking
                            ? "Sending question…"
                            : isIWaitingForAnswer
                              ? `${opponentPlayer?.name || "Rival"} is answering…`
                              : `${opponentPlayer?.name || "Rival"} is thinking…`}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-[#1D1E20] bg-[#E5A93C] px-2 py-0.5 rounded-full shrink-0">
                        Wait
                      </span>
                    </div>
                  )}

                  <div className={cn(!isMyTurn && "hidden md:block")}>
                    <QuestionPanel
                      onAsk={handleAskQuestion}
                      askedQuestions={askedQuestionsMap}
                      disabled={!isMyTurn || !!pendingQuestion || isAsking}
                      disabledReason={
                        isAsking
                          ? "Sending question to opponent..."
                          : isIWaitingForAnswer
                            ? "Opponent is answering your question..."
                            : !isMyTurn
                              ? `${opponentPlayer?.name || "Opponent"} is thinking...`
                              : undefined
                      }
                      questions={gameQuestions}
                    />
                  </div>
                </>
              )}

              {isOpponentAskingMe && opponentQuestionObj && (
                <OpponentQuestionPrompt
                  question={opponentQuestionObj}
                  isAnswering={isAnswering}
                  onAnswer={handleAnswerQuestion}
                />
              )}
            </>
          )}

          <AgentGrid
            externalEliminated={eliminatedIds}
            onToggleEliminated={handleToggleEliminated}
            onResetEliminated={handleResetEliminated}
            onOpenGuessModal={() => setShowGuessModal(true)}
          />
        </div>

        <div className="hidden xl:block h-[calc(100vh-220px)]">
          <ActivityFeed
            entries={activity}
            yourTurn={isMyTurn}
            userName={myPlayer.name || user?.name || "You"}
            opponentName={opponentPlayer?.name || "Opponent"}
          />
        </div>
      </div>

      <div className="xl:hidden fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => setShowMobileActivity(true)}
          className="flex items-center gap-2 px-4 py-2.5 token-btn-surface bg-vg-surface hover:bg-vg-surface-alt text-vg-ink shadow-lg transition active:scale-95 cursor-pointer"
        >
          <Activity className="h-4 w-4 text-vg-accent" />
          <span className="font-display text-xs font-extrabold">Scorepad</span>
          {activity.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-vg-accent text-[11px] font-mono font-bold text-[#FAF7F0] leading-none">
              {activity.length}
            </span>
          )}
        </button>
      </div>

      {showMobileActivity && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="fixed inset-0 bg-[#0F1923]/60 transition-opacity"
            onClick={() => setShowMobileActivity(false)}
          />
          <div className="fixed inset-y-0 right-0 w-full sm:w-96 max-w-[90vw] z-50 bg-vg-canvas border-l-2 border-vg-line-strong flex flex-col shadow-2xl p-3 sm:p-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-vg-line mb-2">
              <span className="font-valorant text-sm font-extrabold uppercase tracking-widest text-vg-ink">
                Match Log
              </span>
              <button
                type="button"
                onClick={() => setShowMobileActivity(false)}
                className="p-1.5 rounded-xs text-vg-ink hover:bg-vg-surface-alt cursor-pointer"
                aria-label="Close match log"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <ActivityFeed
                entries={activity}
                yourTurn={isMyTurn}
                userName={myPlayer.name || user?.name || "You"}
                opponentName={opponentPlayer?.name || "Opponent"}
              />
            </div>
          </div>
        </div>
      )}

      <AgentGuessModal
        isOpen={showGuessModal}
        onClose={() => setShowGuessModal(false)}
        onConfirmGuess={(agentId) => {
          handleGuessConfirm(agentId);
          setShowGuessModal(false);
        }}
        eliminatedIds={eliminatedIds}
        guessesRemaining={myPlayer?.state?.guessesRemaining ?? 0}
      />

      <LeaveGameDialog
        isOpen={showLeaveModal}
        onOpenChange={setShowLeaveModal}
        onConfirmLeave={handleLeaveGame}
      />

      <PartyChatOverlay className="bottom-6 left-6" />
    </main>
  );
}

export default function PlayPage() {
  return (
    <Suspense fallback={<PlayLoadingScreen />}>
      <PlayContent />
    </Suspense>
  );
}
