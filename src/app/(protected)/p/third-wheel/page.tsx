"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import {
  type ThirdWheelClueRequest,
  useThirdWheelStore,
} from "@/store/thirdWheelStore";
import { socket } from "@/socket";
import { ServerEvents } from "@/socket/events";
import {
  addThirdWheelClue,
  advanceThirdWheelRound,
  leaveGame,
  passThirdWheelRound,
  pickThirdWheelAgent,
  requestRematch,
  requestThirdWheelClue,
  startGame,
  submitThirdWheelGuess,
} from "@/socket/emitter";
import { PartyChatOverlay } from "@/components/chat/PartyChatOverlay";
import { cn } from "@/lib/utils";
import { ThirdWheelHeader } from "./_components/ThirdWheelHeader";
import { ThirdWheelStaging } from "./_components/ThirdWheelStaging";
import { ThirdWheelPickStage } from "./_components/ThirdWheelPickStage";
import { ThirdWheelTableRail } from "./_components/ThirdWheelTableRail";
import { ThirdWheelAgentBoard } from "./_components/ThirdWheelAgentBoard";
import { ThirdWheelCluePanel } from "./_components/ThirdWheelCluePanel";
import { ThirdWheelRoundReveal } from "./_components/ThirdWheelRoundReveal";
import { ThirdWheelResultView } from "./_components/ThirdWheelResultView";
import { LeaveGameDialog } from "../guess-agent/_components/LeaveGameDialog";

export default function ThirdWheelPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const {
    game,
    eliminatedAgents,
    clueRequest,
    setClueRequest,
    toggleEliminatedAgent,
    clearEliminatedAgents,
    clearGame,
  } = useThirdWheelStore();

  useEffect(() => {
    if (!game) {
      router.replace("/lobby");
    }
  }, [game, router]);

  useEffect(() => {
    const onClueRequested = (
      payload: ThirdWheelClueRequest & { gameId?: string },
    ) => {
      if (!game || (payload.gameId && payload.gameId !== game.id)) return;
      setClueRequest({
        requesterId: payload.requesterId,
        requesterName: payload.requesterName,
        timestamp: payload.timestamp,
      });
    };

    socket.on(ServerEvents.THIRD_WHEEL_CLUE_REQUESTED, onClueRequested);
    return () => {
      socket.off(ServerEvents.THIRD_WHEEL_CLUE_REQUESTED, onClueRequested);
    };
  }, [game, setClueRequest]);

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
    setShowLeaveDialog(false);
    leaveGame();
    clearGame();
    router.replace("/lobby");
  };

  const handleRequestLeave = () => {
    if (game.status === "FINISHED") {
      handleLeave();
      return;
    }
    setShowLeaveDialog(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col bg-third-wheel-stage text-vg-ink font-body">
        <div className="relative z-20 max-w-[1440px] w-full mx-auto px-3 sm:px-5 pt-3 sm:pt-4 shrink-0">
          <ThirdWheelHeader game={game} myId={myId} onLeave={handleRequestLeave} />
        </div>

        {game.status === "WAITING" ? (
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col">
            <ThirdWheelStaging game={game} myId={myId} onStart={startGame} />
          </div>
        ) : game.status === "FINISHED" ? (
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col">
            <div className="my-auto w-full">
              <ThirdWheelResultView
                game={game}
                isHost={isHost}
                onRematch={requestRematch}
                onBackToLobby={handleLeave}
              />
            </div>
          </div>
        ) : roundPhase === "PICKING_AGENT" ? (
          <div className="relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
            <ThirdWheelPickStage
              game={game}
              onPickAgent={pickThirdWheelAgent}
            />
          </div>
        ) : roundPhase === "ROUND_END" ? (
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col">
            <div className="my-auto w-full">
              <ThirdWheelRoundReveal
                game={game}
                isHost={isHost}
                onNextRound={advanceThirdWheelRound}
              />
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-3 sm:px-5 pt-3 pb-16 lg:pb-3 flex flex-col lg:grid lg:grid-cols-[264px_1fr_336px] xl:grid-cols-[288px_1fr_364px] gap-3 sm:gap-4 items-stretch lg:overflow-hidden">
            <div className="order-1 lg:order-1 min-w-0">
              <ThirdWheelTableRail game={game} myId={myId} />
            </div>
            <div
              className={cn(
                "min-w-0 min-h-0 flex-1 lg:order-2",
                game.state?.myRole === "THIRD_WHEEL" ? "order-3" : "order-2",
              )}
            >
              <ThirdWheelAgentBoard
                game={game}
                myId={myId}
                eliminatedAgents={eliminatedAgents}
                onToggleEliminate={toggleEliminatedAgent}
                onClearEliminated={clearEliminatedAgents}
                onSubmitGuess={submitThirdWheelGuess}
                onPassRound={passThirdWheelRound}
              />
            </div>
            <div
              className={cn(
                "min-w-0 min-h-0 lg:order-3",
                game.state?.myRole === "THIRD_WHEEL" ? "order-2" : "order-3",
              )}
            >
              <ThirdWheelCluePanel
                game={game}
                myId={myId}
                clueRequest={clueRequest}
                onAddClue={addThirdWheelClue}
                onRequestClue={requestThirdWheelClue}
              />
            </div>
          </div>
        )}

        <PartyChatOverlay className="bottom-4 left-4" />

        <LeaveGameDialog
          isOpen={showLeaveDialog}
          onOpenChange={setShowLeaveDialog}
          onConfirmLeave={handleLeave}
          description="Exiting now leaves this match and sends you back to the lobby."
          confirmLabel="Leave"
        />
      </main>
    </MotionConfig>
  );
}
