import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { socket } from "@/socket";
import { ServerEvents } from "@/socket/events";
import { useGameStore } from "@/store/gameStore";
import { useTempResultStore } from "@/store/tempResultStore";
import {
  askQuestion as sendAskQuestion,
  answerQuestion as sendAnswerQuestion,
  consumeNo,
  submitGuess,
  leaveGame,
} from "@/socket/emitter";
import { GuessAgentGameDTO, GuessAgentPlayerDTO, PendingQuestion } from "@/types/game";
import { QuestionItem } from "@/lib/data";
import { toast } from "sonner";

interface UsePlaySocketProps {
  game: GuessAgentGameDTO | null;
  myPlayer?: GuessAgentPlayerDTO;
  isMyTurn: boolean;
  pendingQuestion?: PendingQuestion;
  isOpponentAskingMe: boolean;
  isFreeform: boolean;
}

export function usePlaySocket({
  game,
  myPlayer,
  isMyTurn,
  pendingQuestion,
  isOpponentAskingMe,
  isFreeform,
}: UsePlaySocketProps) {
  const router = useRouter();
  const { clearGame } = useGameStore();

  const [isAsking, setIsAsking] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const [isConsumingNo, setIsConsumingNo] = useState(false);

  const pathname = usePathname();

  useEffect(() => {
    setIsAsking(false);
    setIsAnswering(false);
  }, [game?.state?.turnNumber, game?.state?.pendingQuestion]);

  useEffect(() => {
    const handleGameEnd = (endedGame: GuessAgentGameDTO) => {
      if (endedGame) {
        useGameStore.getState().setGame(endedGame);
        useTempResultStore.getState().setTempResultGame(endedGame);
      }
    };
    socket.on(ServerEvents.GAME_END, handleGameEnd);
    return () => {
      socket.off(ServerEvents.GAME_END, handleGameEnd);
    };
  }, []);

  useEffect(() => {
    const handleGameSync = (syncedGame: GuessAgentGameDTO | null) => {
      if (!syncedGame || (typeof syncedGame === "object" && !syncedGame.id)) {
        const currentGame = useGameStore.getState().game;
        const isFinished =
          currentGame?.status === "FINISHED" ||
          (!currentGame &&
            useTempResultStore.getState().tempResultGame?.status === "FINISHED");

        if (!isFinished) {
          if (pathname.startsWith("/p/guess-agent")) {
            toast.error("Game not found. Redirecting to lobby.");
            router.push("/lobby");
          }
          clearGame();
        }
      }
    };
    socket.on(ServerEvents.GAME_SYNC, handleGameSync);
    return () => {
      socket.off(ServerEvents.GAME_SYNC, handleGameSync);
    };
  }, [router, pathname, clearGame]);

  useEffect(() => {
    const onError = (err: any) => {
      setIsAsking(false);
      setIsAnswering(false);
      if (
        err?.message === "Player is not in a game" ||
        err?.errorCode === "PLAYER_NOT_IN_GAME"
      ) {
        return;
      }
      const msg = err?.message || "An error occurred";
      toast.error(msg);
    };
    socket.on(ServerEvents.ERROR, onError);
    return () => {
      socket.off(ServerEvents.ERROR, onError);
    };
  }, []);

  const handleAskQuestion = useCallback(
    (q: QuestionItem) => {
      if (game && isMyTurn && !pendingQuestion && !isAsking) {
        setIsAsking(true);
        sendAskQuestion(q.id);
      }
    },
    [game, isMyTurn, pendingQuestion, isAsking]
  );

  const handleAnswerQuestion = useCallback(
    (answer: "yes" | "no") => {
      if (game && isOpponentAskingMe && !isAnswering) {
        setIsAnswering(true);
        sendAnswerQuestion(answer.toUpperCase() as "YES" | "NO");
      }
    },
    [game, isOpponentAskingMe, isAnswering]
  );

  const handleConsumeNo = useCallback(() => {
    const remaining = myPlayer?.state?.nosRemaining ?? 0;
    if (!isConsumingNo && (remaining === -1 || remaining > 0)) {
      setIsConsumingNo(true);
      consumeNo();
      setTimeout(() => setIsConsumingNo(false), 600);
    }
  }, [isConsumingNo, myPlayer?.state?.nosRemaining]);

  const handleGuessConfirm = useCallback(
    (agentId: string) => {
      if (!game) return;
      const remaining = myPlayer?.state?.guessesRemaining ?? 0;
      if (isFreeform) {
        if (remaining !== -1 && remaining <= 0) return;
      } else {
        if (!isMyTurn || (remaining !== -1 && remaining <= 0)) return;
      }
      submitGuess(agentId);
    },
    [game, isFreeform, isMyTurn, myPlayer?.state?.guessesRemaining]
  );

  const handleLeaveGame = useCallback(() => {
    leaveGame();
    clearGame();
    router.replace("/lobby");
  }, [clearGame, router]);

  return {
    isAsking,
    isAnswering,
    isConsumingNo,
    handleAskQuestion,
    handleAnswerQuestion,
    handleConsumeNo,
    handleGuessConfirm,
    handleLeaveGame,
  };
}
