import { beforeEach, describe, expect, it } from "vitest";
import { useThirdWheelStore } from "@/store/thirdWheelStore";
import {
  DefaultThirdWheelSettings,
  ThirdWheelGameDTO,
} from "@/types/thirdWheel";

function makeThirdWheelDTO(
  id: string,
  roundNumber: number,
): ThirdWheelGameDTO {
  return {
    id,
    mode: "THIRD_WHEEL",
    status: "PLAYING",
    hostId: "p1",
    createdAt: 1000,
    settings: DefaultThirdWheelSettings,
    players: [
      { id: "p1", name: "Alpha", role: "THIRD_WHEEL", score: 0 },
      { id: "p2", name: "Bravo", role: "GUESSER", score: 0 },
      { id: "p3", name: "Charlie", role: "GUESSER", score: 0 },
    ],
    state: {
      myRole: "GUESSER",
      roundNumber,
      totalRounds: 3,
      roundPhase: "ACTIVE",
      thirdWheelOrder: ["p1", "p2", "p3"],
      thirdWheelId: "p1",
      boardAgentIds: ["jett", "sova", "omen"],
      secretAgent: null,
      clues: [],
      guesserStates: {},
      scores: { p1: 0, p2: 0, p3: 0 },
      roundHistory: [],
    },
  };
}

beforeEach(() => {
  useThirdWheelStore.getState().clearGame();
});

describe("useThirdWheelStore", () => {
  it("toggles eliminated agents on and off", () => {
    const store = useThirdWheelStore.getState();
    store.setGame(makeThirdWheelDTO("g1", 1));

    store.toggleEliminatedAgent("jett");
    store.toggleEliminatedAgent("sova");
    expect(useThirdWheelStore.getState().eliminatedAgents).toEqual(["jett", "sova"]);

    store.toggleEliminatedAgent("jett");
    expect(useThirdWheelStore.getState().eliminatedAgents).toEqual(["sova"]);
  });

  it("preserves eliminatedAgents on updates within the same game and round", () => {
    const store = useThirdWheelStore.getState();
    store.setGame(makeThirdWheelDTO("g1", 1));
    store.toggleEliminatedAgent("omen");

    store.setGame(makeThirdWheelDTO("g1", 1));
    expect(useThirdWheelStore.getState().eliminatedAgents).toEqual(["omen"]);
  });

  it("clears eliminatedAgents when roundNumber changes, game.id changes, or clearGame is called", () => {
    const store = useThirdWheelStore.getState();
    store.setGame(makeThirdWheelDTO("g1", 1));
    store.toggleEliminatedAgent("jett");

    store.setGame(makeThirdWheelDTO("g1", 2));
    expect(useThirdWheelStore.getState().eliminatedAgents).toEqual([]);

    store.toggleEliminatedAgent("sova");
    store.setGame(makeThirdWheelDTO("g2", 2));
    expect(useThirdWheelStore.getState().eliminatedAgents).toEqual([]);

    store.toggleEliminatedAgent("omen");
    store.clearGame();
    expect(useThirdWheelStore.getState().game).toBeNull();
    expect(useThirdWheelStore.getState().eliminatedAgents).toEqual([]);
  });
});
