import { create } from "zustand";
import { CalloutsGameDTO } from "@/types/callouts";

interface CalloutsStore {
  game: CalloutsGameDTO | null;
  setGame: (game: CalloutsGameDTO | null) => void;
  clearGame: () => void;
}

export const useCalloutsStore = create<CalloutsStore>((set) => ({
  game: null,
  setGame: (game) => set({ game }),
  clearGame: () => set({ game: null }),
}));
