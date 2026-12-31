import { create } from "zustand";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";

export interface ThirdWheelClueRequest {
  requesterId: string;
  requesterName: string;
  timestamp: number;
}

interface ThirdWheelStore {
  game: ThirdWheelGameDTO | null;
  eliminatedAgents: string[];
  clueRequest: ThirdWheelClueRequest | null;
  setGame: (game: ThirdWheelGameDTO | null) => void;
  setClueRequest: (request: ThirdWheelClueRequest | null) => void;
  toggleEliminatedAgent: (agentId: string) => void;
  clearEliminatedAgents: () => void;
  clearGame: () => void;
}

export const useThirdWheelStore = create<ThirdWheelStore>((set) => ({
  game: null,
  eliminatedAgents: [],
  clueRequest: null,
  setGame: (game) =>
    set((prev) => {
      const prevRound = prev.game?.state?.roundNumber;
      const nextRound = game?.state?.roundNumber;
      const prevClueCount = prev.game?.state?.clues.length ?? 0;
      const nextClueCount = game?.state?.clues.length ?? 0;
      const roundChanged =
        game === null ||
        prev.game?.id !== game.id ||
        prevRound !== nextRound;
      const clueAdded = nextClueCount > prevClueCount;
      return {
        game,
        eliminatedAgents: roundChanged ? [] : prev.eliminatedAgents,
        clueRequest: roundChanged || clueAdded ? null : prev.clueRequest,
      };
    }),
  setClueRequest: (clueRequest) => set({ clueRequest }),
  toggleEliminatedAgent: (agentId) =>
    set((prev) => ({
      eliminatedAgents: prev.eliminatedAgents.includes(agentId)
        ? prev.eliminatedAgents.filter((id) => id !== agentId)
        : [...prev.eliminatedAgents, agentId],
    })),
  clearEliminatedAgents: () => set({ eliminatedAgents: [] }),
  clearGame: () => set({ game: null, eliminatedAgents: [], clueRequest: null }),
}));
