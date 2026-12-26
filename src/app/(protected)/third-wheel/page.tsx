"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useThirdWheelStore } from "@/store/thirdWheelStore";
import {
  addThirdWheelClue,
  advanceThirdWheelRound,
  leaveGame,
  passThirdWheelRound,
  pickThirdWheelAgent,
  requestRematch,
  startGame,
  submitThirdWheelGuess,
} from "@/socket/emitter";
import { PartyChatOverlay } from "@/components/chat/PartyChatOverlay";
import { ThirdWheelHeader } from "./_components/ThirdWheelHeader";
import { ThirdWheelStaging } from "./_components/ThirdWheelStaging";
import { ThirdWheelPickStage } from "./_components/ThirdWheelPickStage";
import { ThirdWheelAgentBoard } from "./_components/ThirdWheelAgentBoard";
import { ThirdWheelCluePanel } from "./_components/ThirdWheelCluePanel";
import { ThirdWheelRoundReveal } from "./_components/ThirdWheelRoundReveal";
import { ThirdWheelResultView } from "./_components/ThirdWheelResultView";
import { ThirdWheelCeremonyOverlay } from "./_components/ThirdWheelCeremonyOverlay";

export default function ThirdWheelPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const {
    game,
    eliminatedAgents,
    toggleEliminatedAgent,
    clearEliminatedAgents,
    clearGame,
  } = useThirdWheelStore();

  useEffect(() => {
    if (!game) {
      router.replace("/lobby");
    }
  }, [game, router]);

  if (!game) {
    return (
      <main className="min-h-dvh bg-tabletop flex flex-col items-center justify-center text-vg-ink">
        <Loader2 className="h-8 w-8 text-vg-brass animate-spin" />
        <span className="text-xs text-vg-ink-muted font-semibold mt-3">
          Returning to lobby…
        </span>
      </main>
    );
  }

  const myId = user?.id;
  const isHost = game.hostId === myId;
  const state = game.state;
  const roundPhase = state?.roundPhase;
  const thirdWheelPlayer = game.players.find(
    (p) => p.id === state?.thirdWheelId,
  );

  const handleLeave = () => {
    leaveGame();
    clearGame();
    router.replace("/lobby");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col bg-tabletop text-vg-ink font-body">
        <div className="w-full max-w-[1560px] mx-auto px-3 sm:px-4 pt-2 sm:pt-2.5 shrink-0">
          <ThirdWheelHeader game={game} myId={myId} onLeave={handleLeave} />
        </div>

        {game.status === "PLAYING" && state && roundPhase === "PICKING_AGENT" && (
          <ThirdWheelCeremonyOverlay
            key={`${game.id}-${state.roundNumber}`}
            roundNumber={state.roundNumber}
            totalRounds={state.totalRounds}
            thirdWheelName={thirdWheelPlayer?.name ?? "Player"}
            isMeThirdWheel={state.myRole === "THIRD_WHEEL"}
          />
        )}

        {game.status === "WAITING" ? (
          <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto">
            <ThirdWheelStaging game={game} myId={myId} onStart={startGame} />
          </div>
        ) : game.status === "FINISHED" ? (
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-center">
            <ThirdWheelResultView
              game={game}
              isHost={isHost}
              onRematch={requestRematch}
              onBackToLobby={handleLeave}
            />
          </div>
        ) : roundPhase === "PICKING_AGENT" ? (
          <div className="flex-1 min-h-0 flex flex-col lg:overflow-hidden">
            <ThirdWheelPickStage
              game={game}
              onPickAgent={pickThirdWheelAgent}
            />
          </div>
        ) : roundPhase === "ROUND_END" ? (
          <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto">
            <ThirdWheelRoundReveal
              game={game}
              isHost={isHost}
              onNextRound={advanceThirdWheelRound}
            />
          </div>
        ) : (
          <div className="flex-1 min-h-0 max-w-[1560px] w-full mx-auto px-3 sm:px-4 py-2.5 flex flex-col lg:grid lg:grid-cols-[1fr_330px] xl:grid-cols-[1fr_350px] gap-3 items-stretch lg:overflow-hidden">
            <ThirdWheelAgentBoard
              game={game}
              myId={myId}
              eliminatedAgents={eliminatedAgents}
              onToggleEliminate={toggleEliminatedAgent}
              onClearEliminated={clearEliminatedAgents}
              onSubmitGuess={submitThirdWheelGuess}
              onPassRound={passThirdWheelRound}
            />
            <ThirdWheelCluePanel game={game} onAddClue={addThirdWheelClue} />
          </div>
        )}

        <PartyChatOverlay className="bottom-4 left-4" />
      </main>
    </MotionConfig>
  );
}
