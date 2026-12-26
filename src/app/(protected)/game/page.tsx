"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PartyChatOverlay } from "@/components/chat/PartyChatOverlay";
import { usePartyStore } from "@/store/partyStore";
import { useAuthStore } from "@/store/authStore";
import { useGameStore } from "@/store/gameStore";
import { requestRematch } from "@/socket/emitter";
import { socket } from "@/socket";
import { ServerEvents } from "@/socket/events";
import { useResultData } from "./_hooks/useResultData";
import { ResultHeader } from "./_components/ResultHeader";
import { ResultProfileSidebar } from "./_components/ResultProfileSidebar";
import { ResultFaceOff } from "./_components/ResultFaceOff";
import { ResultTimelineSidebar } from "./_components/ResultTimelineSidebar";
import { ResultFooter } from "./_components/ResultFooter";

function GameResultContent() {
  const router = useRouter();
  const { party } = usePartyStore();
  const { user } = useAuthStore();
  const { game } = useGameStore();
  const [isRematching, setIsRematching] = useState(false);

  const {
    isLoading,
    clearGame,
    myAgentObj,
    oppAgentObj,
    userName,
    oppName,
    isVictory,
    isTie,
    isDefeat,
    roundsPlayed,
    totalQuestions,
    maxNos,
    userNosUsed,
    opponentNosUsed,
    guessesMade,
    accuracy,
    timeTaken,
    timeline,
  } = useResultData();

  const isHost = Boolean(party && user?.id && party.leaderId === user.id);
  const opponentMember = party?.members.find((m) => m.id !== user?.id);
  const hasOpponent = Boolean(opponentMember);
  const mySeriesWins = user?.id ? party?.seriesScore?.[user.id] ?? 0 : 0;
  const oppSeriesWins = opponentMember?.id ? party?.seriesScore?.[opponentMember.id] ?? 0 : 0;

  useEffect(() => {
    if (game && (game.status === "WAITING" || game.status === "STARTING" || game.status === "PLAYING")) {
      setIsRematching(false);
      router.replace("/p/guess-agent");
    }
  }, [game, router]);

  useEffect(() => {
    const onError = () => {
      setIsRematching(false);
    };
    socket.on(ServerEvents.ERROR, onError);
    return () => {
      socket.off(ServerEvents.ERROR, onError);
    };
  }, []);

  const handleRematch = () => {
    if (!isHost || !hasOpponent || isRematching) return;
    setIsRematching(true);
    requestRematch();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-tabletop flex flex-col items-center justify-center text-vg-ink">
        <Loader2 className="h-10 w-10 text-[#FF4655] animate-spin" />
        <span className="text-xs text-vg-ink-muted font-valorant font-bold uppercase tracking-widest mt-4">
          Loading Match Report...
        </span>
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden overflow-y-auto bg-tabletop text-vg-ink select-none flex flex-col font-body">
      <ResultHeader onBackToLobby={() => clearGame()} />

      <div className="flex-1 p-3 sm:p-5 flex flex-col xl:grid xl:grid-cols-[280px_1fr_320px] gap-5 max-w-[1600px] mx-auto w-full">
        <div className="order-2 xl:order-1">
          <ResultProfileSidebar
            userName={userName}
            myAgentObj={myAgentObj}
            isVictory={isVictory}
            isTie={isTie}
            oppName={oppName}
            oppAgentObj={oppAgentObj}
            totalQuestions={totalQuestions}
            userNosUsed={userNosUsed}
            maxNos={maxNos}
            guessesMade={guessesMade}
            timeTaken={timeTaken}
            roundsPlayed={roundsPlayed}
          />
        </div>

        <div className="order-1 xl:order-2">
          <ResultFaceOff
            isVictory={isVictory}
            isTie={isTie}
            isDefeat={isDefeat}
            userName={userName}
            oppName={oppName}
            myAgentObj={myAgentObj}
            oppAgentObj={oppAgentObj}
            roundsPlayed={roundsPlayed}
            totalQuestions={totalQuestions}
            userNosUsed={userNosUsed}
            opponentNosUsed={opponentNosUsed}
            guessesMade={guessesMade}
            accuracy={accuracy}
            mySeriesWins={mySeriesWins}
            oppSeriesWins={oppSeriesWins}
          />
        </div>

        <div className="order-3">
          <ResultTimelineSidebar
            timeline={timeline}
            userName={userName}
            oppName={oppName}
          />
        </div>
      </div>

      <ResultFooter
        onBackToLobby={() => clearGame()}
        onRematch={handleRematch}
        canRematch={isHost && hasOpponent}
        isRematching={isRematching}
        isHost={isHost}
        hasOpponent={hasOpponent}
      />

      <PartyChatOverlay className="bottom-20 left-4 sm:left-6" />
    </main>
  );
}

export default function GameResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-tabletop flex flex-col items-center justify-center text-vg-ink">
          <Loader2 className="h-10 w-10 text-[#FF4655] animate-spin" />
          <span className="text-xs text-vg-ink-muted font-valorant font-bold uppercase tracking-widest mt-4">
            Loading Match Report...
          </span>
        </div>
      }
    >
      <GameResultContent />
    </Suspense>
  );
}
