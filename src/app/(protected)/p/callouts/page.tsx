"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useCalloutsStore } from "@/store/calloutsStore";
import {
  endCalloutsTurn,
  giveCalloutsClue,
  leaveGame,
  requestRematch,
  revealCalloutsCard,
  toggleCalloutsCardMark,
} from "@/socket/emitter";
import { PartyChatOverlay } from "@/components/chat/PartyChatOverlay";
import { CalloutsHeader } from "./_components/CalloutsHeader";
import { CalloutsTeamStaging } from "./_components/CalloutsTeamStaging";
import { CalloutsBoard } from "./_components/CalloutsBoard";
import { CalloutsClueBar } from "./_components/CalloutsClueBar";
import { CalloutsScorepad } from "./_components/CalloutsScorepad";
import { CalloutsResultBanner } from "./_components/CalloutsResultBanner";
import { LeaveGameDialog } from "../guess-agent/_components/LeaveGameDialog";

export default function CalloutsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { game, clearGame } = useCalloutsStore();
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);

  useEffect(() => {
    if (!game) {
      router.replace("/lobby");
    }
  }, [game, router]);

  if (!game) {
    return (
      <main className="min-h-screen bg-tabletop flex flex-col items-center justify-center text-vg-ink">
        <Loader2 className="h-8 w-8 text-vg-accent animate-spin" />
        <span className="text-xs text-vg-ink-muted font-semibold mt-3">
          Returning to lobby…
        </span>
      </main>
    );
  }

  const myId = user?.id;
  const isHost = game.hostId === myId;
  const me = game.players.find((p) => p.id === myId);
  const isIgl = me?.role === "IGL";
  const turnNumber = game.state?.turnNumber;
  const canReveal =
    game.status === "PLAYING" &&
    game.state?.phase === "GUESS" &&
    me?.team === game.state?.activeTeam &&
    !isIgl;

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

  const handleRematch = () => {
    requestRematch();
  };

  return (
    <main className="min-h-screen flex flex-col bg-tabletop text-vg-ink font-body">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-5 pt-2.5 sm:pt-4 shrink-0">
        <CalloutsHeader game={game} myId={myId} onLeave={handleRequestLeave} />
      </div>

      {game.status === "WAITING" ? (
        <div className="flex-1 flex items-center justify-center">
          <CalloutsTeamStaging game={game} myId={myId} />
        </div>
      ) : (
        <div className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-5 pt-3 pb-6 flex flex-col xl:grid xl:grid-cols-[1fr_310px] gap-4 items-start">
          <div className="flex flex-col gap-3 min-w-0 w-full">
            {game.status === "FINISHED" && (
              <CalloutsResultBanner
                game={game}
                isHost={isHost}
                onRematch={handleRematch}
                onBackToLobby={handleLeave}
              />
            )}

            <CalloutsClueBar
              game={game}
              myId={myId}
              onGiveClue={giveCalloutsClue}
              onEndTurn={() => endCalloutsTurn(turnNumber)}
            />

            <CalloutsBoard
              cards={game.state?.cards ?? []}
              cardMarks={game.state?.cardMarks ?? {}}
              players={game.players}
              myId={myId}
              activeTeam={game.state?.activeTeam ?? "ATTACK"}
              isIgl={isIgl || game.status === "FINISHED"}
              canReveal={canReveal}
              onToggleMark={(cardIndex) =>
                toggleCalloutsCardMark(cardIndex, turnNumber)
              }
              onRevealCard={(cardIndex) =>
                revealCalloutsCard(cardIndex, turnNumber)
              }
            />
          </div>

          <CalloutsScorepad game={game} myId={myId} />
        </div>
      )}

      <PartyChatOverlay className="bottom-6 left-6" />

      <LeaveGameDialog
        isOpen={showLeaveDialog}
        onOpenChange={setShowLeaveDialog}
        onConfirmLeave={handleLeave}
        description="Exiting now leaves this match and sends you back to the lobby."
        confirmLabel="Leave"
      />
    </main>
  );
}
