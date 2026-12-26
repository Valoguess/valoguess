"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { socket } from "@/socket";
import { ServerEvents } from "@/socket/events";
import { useGameStore } from "@/store/gameStore";
import { useTempResultStore } from "@/store/tempResultStore";
import { createGame, startGame, leaveGame, requestRematch } from "@/socket/emitter";
import { Party } from "@/types/party";
import { useGameSettingsStore } from "@/store/gameSettingsStore";
import { toast } from "sonner";

interface UseGameLifecycleProps {
  party: Party | null;
  userId?: string;
  onSetErrorMsg?: (msg: string) => void;
  onSetIsCreatingOrJoining?: (val: boolean) => void;
}

export function useGameLifecycle({
  party,
  userId,
  onSetErrorMsg,
  onSetIsCreatingOrJoining,
}: UseGameLifecycleProps) {
  const router = useRouter();
  const { game, clearGame } = useGameStore();
  const [isStartingGame, setIsStartingGame] = useState(false);
  const startedGameRef = useRef<string | null>(null);

  const isHost = party ? party.leaderId === userId : true;
  const opponent = party?.members?.find((m) => m.id !== userId);

  useEffect(() => {
    if (game && (game.status === "FINISHED" || game.status === "WAITING")) {
      if (game.status === "WAITING") {
        leaveGame();
      }
      clearGame();
    }
  }, []);

  useEffect(() => {
    if (!opponent?.id) {
      setIsStartingGame(false);
    }
  }, [opponent?.id]);

  useEffect(() => {
    if (!game) return;

    if (game.status === "WAITING") {
      setIsStartingGame(true);
      if (isHost) {
        if (startedGameRef.current !== game.id) {
          startedGameRef.current = game.id;
          startGame();
        }
      }
      return;
    }

    if (game.status === "STARTING" || game.status === "PLAYING") {
      setIsStartingGame(true);
      router.push("/p/guess-agent");
    }
  }, [game?.status, game?.id, isHost, router]);

  useEffect(() => {
    if (!isStartingGame) return;
    const timer = setTimeout(() => {
      if (!game || game.status === "WAITING" || game.status === "FINISHED") {
        setIsStartingGame(false);
      }
    }, 8000);
    return () => clearTimeout(timer);
  }, [isStartingGame, game]);

  useEffect(() => {
    const onError = (err: any) => {
      setIsStartingGame(false);
      onSetIsCreatingOrJoining?.(false);
      startedGameRef.current = null;
      if (
        err?.message === "Player is not in a game" ||
        err?.errorCode === "PLAYER_NOT_IN_GAME"
      ) {
        return;
      }
      if (
        (err?.errorCode === "GAME_ALREADY_STARTED" ||
          err?.code === "GAME_ALREADY_STARTED") &&
        game?.id
      ) {
        router.push("/p/guess-agent");
        return;
      }
      const msg = err?.message || "An error occurred";
      toast.error(msg);
      onSetErrorMsg?.(msg);
      setTimeout(() => onSetErrorMsg?.(""), 4000);
    };

    socket.on(ServerEvents.ERROR, onError);
    return () => {
      socket.off(ServerEvents.ERROR, onError);
    };
  }, [game?.id, onSetErrorMsg, onSetIsCreatingOrJoining, router]);

  const handleStartGame = useCallback(() => {
    if (!party?.id || !isHost || !opponent?.id) return;

    useTempResultStore.getState().clearTempResultGame();
    setIsStartingGame(true);

    if (game?.id && game.status === "WAITING") {
      if (startedGameRef.current !== game.id) {
        startedGameRef.current = game.id;
        startGame();
      }
      return;
    }

    startedGameRef.current = null;
    const settings = useGameSettingsStore.getState();
    createGame({
      questionMode: settings.questionMode ?? "PRESET",
      difficulty: settings.difficulty ?? "BALANCED",
      timePerRound: settings.timer,
      maxNos: settings.maxNos,
      maxGuesses: settings.maxGuesses,
      questionCount: settings.questionCount,
    });
  }, [party?.id, isHost, opponent?.id, game?.id, game?.status]);

  const handleRematch = useCallback(() => {
    if (!party?.id || !isHost || !opponent?.id) return;

    useTempResultStore.getState().clearTempResultGame();
    startedGameRef.current = null;
    setIsStartingGame(true);
    requestRematch();
  }, [party?.id, isHost, opponent?.id]);

  return {
    handleStartGame,
    handleRematch,
    isStartingGame,
  };
}
