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
      <main className="min-h-screen bg-tabletop flex flex-col items-center justify-center text-vg-ink">
        <Loader2 className="h-8 w-8 text-vg-brass animate-spin" />
        <span className="text-xs text-vg-ink-muted font-semibold mt-3">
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
      <main className="min-h-screen flex flex-col bg-tabletop text-vg-ink font-body">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-2.5 sm:pt-4 shrink-0">
          <ThirdWheelHeader game={game} myId={myId} onLeave={handleLeave} />
        </div>

        {game.status === "WAITING" ? (
          <div className="flex-1 flex items-center justify-center">
            <ThirdWheelStaging game={game} myId={myId} onStart={startGame} />
          </div>
        ) : game.status === "FINISHED" ? (
          <div className="flex-1">
            <ThirdWheelResultView
              game={game}
              isHost={isHost}
              onRematch={requestRematch}
              onBackToLobby={handleLeave}
            />
          </div>
        ) : roundPhase === "PICKING_AGENT" ? (
          <div className="flex-1">
            <ThirdWheelPickStage
              game={game}
              onPickAgent={pickThirdWheelAgent}
            />
          </div>
        ) : roundPhase === "ROUND_END" ? (
          <div className="flex-1 flex items-center justify-center">
            <ThirdWheelRoundReveal
              game={game}
              isHost={isHost}
              onNextRound={advanceThirdWheelRound}
            />
          </div>
        ) : (
          <div className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 pt-3 pb-6 flex flex-col xl:grid xl:grid-cols-[1fr_340px] gap-4 items-start">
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

        <PartyChatOverlay className="bottom-6 left-6" />
      </main>
    </MotionConfig>
  );
}
