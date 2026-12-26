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
      <main className="min-h-dvh bg-third-wheel-stage flex flex-col items-center justify-center text-vg-ink">
        <Loader2 className="relative z-10 h-7 w-7 text-vg-brass animate-spin" />
        <span className="relative z-10 text-xs text-vg-ink-muted font-medium mt-3">
          Returning to lobby…
        </span>
      </main>
    );
  }

  const myId = user?.id;
  const isHost = game.hostId === myId;
  const roundPhase = game.state?.roundPhase;

  const handleLeave = () => {
    leaveGame();
    clearGame();
    router.replace("/lobby");
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col bg-third-wheel-stage text-vg-ink font-body">
        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-3 sm:px-5 pt-2.5 shrink-0">
          <ThirdWheelHeader game={game} myId={myId} onLeave={handleLeave} />
        </div>

        {game.status === "WAITING" ? (
          <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center overflow-y-auto">
            <ThirdWheelStaging game={game} myId={myId} onStart={startGame} />
          </div>
        ) : game.status === "FINISHED" ? (
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col justify-center">
            <ThirdWheelResultView
              game={game}
              isHost={isHost}
              onRematch={requestRematch}
              onBackToLobby={handleLeave}
            />
          </div>
        ) : roundPhase === "PICKING_AGENT" ? (
          <div className="relative z-10 flex-1 min-h-0 flex flex-col lg:overflow-hidden">
            <ThirdWheelPickStage
              game={game}
              onPickAgent={pickThirdWheelAgent}
            />
          </div>
        ) : roundPhase === "ROUND_END" ? (
          <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center overflow-y-auto">
            <ThirdWheelRoundReveal
              game={game}
              isHost={isHost}
              onNextRound={advanceThirdWheelRound}
            />
          </div>
        ) : (
          <div className="relative z-10 flex-1 min-h-0 max-w-[1320px] w-full mx-auto px-3 sm:px-5 py-3 flex flex-col lg:grid lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px] gap-4 items-stretch lg:overflow-hidden">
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
