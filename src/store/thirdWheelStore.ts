import { create } from "zustand";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";

interface ThirdWheelStore {
  game: ThirdWheelGameDTO | null;
  eliminatedAgents: string[];
  setGame: (game: ThirdWheelGameDTO | null) => void;
  toggleEliminatedAgent: (agentId: string) => void;
  clearEliminatedAgents: () => void;
  clearGame: () => void;
}

export const useThirdWheelStore = create<ThirdWheelStore>((set) => ({
  game: null,
  eliminatedAgents: [],
  setGame: (game) =>
    set((prev) => {
      const prevRound = prev.game?.state?.roundNumber;
      const nextRound = game?.state?.roundNumber;
      const roundChanged =
        game === null ||
        prev.game?.id !== game.id ||
        prevRound !== nextRound;
      return {
        game,
        eliminatedAgents: roundChanged ? [] : prev.eliminatedAgents,
      };
    }),
  toggleEliminatedAgent: (agentId) =>
    set((prev) => ({
      eliminatedAgents: prev.eliminatedAgents.includes(agentId)
        ? prev.eliminatedAgents.filter((id) => id !== agentId)
        : [...prev.eliminatedAgents, agentId],
    })),
  clearEliminatedAgents: () => set({ eliminatedAgents: [] }),
  clearGame: () => set({ game: null, eliminatedAgents: [] }),
}));
