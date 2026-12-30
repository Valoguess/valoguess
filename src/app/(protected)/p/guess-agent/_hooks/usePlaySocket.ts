import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { socket } from "@/socket";
import { ServerEvents } from "@/socket/events";
import { useGameStore } from "@/store/gameStore";
import {
  askQuestion as sendAskQuestion,
  answerQuestion as sendAnswerQuestion,
  consumeNo,
  submitGuess,
  leaveGame,
} from "@/socket/emitter";
import { GuessAgentGameDTO, GuessAgentPlayerDTO, PendingQuestion } from "@/types/game";
import { QuestionItem } from "@/lib/data";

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
  const clearGame = useGameStore((s) => s.clearGame);

  const [isAsking, setIsAsking] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const [isConsumingNo, setIsConsumingNo] = useState(false);
  const consumeNoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (consumeNoTimerRef.current) {
        clearTimeout(consumeNoTimerRef.current);
        consumeNoTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    setIsAsking(false);
    setIsAnswering(false);
  }, [game?.state?.turnNumber, game?.state?.pendingQuestion]);

  useEffect(() => {
    const onError = () => {
      setIsAsking(false);
      setIsAnswering(false);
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
      if (consumeNoTimerRef.current) {
        clearTimeout(consumeNoTimerRef.current);
      }
      consumeNoTimerRef.current = setTimeout(() => {
        consumeNoTimerRef.current = null;
        setIsConsumingNo(false);
      }, 600);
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
