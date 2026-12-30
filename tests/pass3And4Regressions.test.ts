import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  destroyMock,
  toastErrorMock,
  toastWarningMock,
  defineCommandMock,
  slidingWindowAttemptMock,
} = vi.hoisted(() => ({
  destroyMock: vi.fn().mockResolvedValue({ result: "ok" }),
  toastErrorMock: vi.fn(),
  toastWarningMock: vi.fn(),
  defineCommandMock: vi.fn(),
  slidingWindowAttemptMock: vi.fn(),
}));

vi.mock("cloudinary", () => ({
  v2: {
    config: () => ({ cloud_name: "demo" }),
    uploader: {
      destroy: destroyMock,
    },
  },
}));

vi.mock("sonner", () => ({
  toast: {
    error: toastErrorMock,
    warning: toastWarningMock,
  },
}));

vi.mock("@/socket", () => ({
  socket: {
    connected: false,
    emit: vi.fn(),
    disconnect: vi.fn(),
    connect: vi.fn(),
  },
  clearCachedSocketToken: vi.fn(),
}));

vi.mock("@/lib/redis", () => ({
  redis: {
    defineCommand: defineCommandMock,
    slidingWindowAttempt: slidingWindowAttemptMock,
  },
}));

import { usePartyStore } from "@/store/partyStore";
import { useGameStore } from "@/store/gameStore";
import { useCalloutsStore } from "@/store/calloutsStore";
import { useThirdWheelStore } from "@/store/thirdWheelStore";
import { useTempResultStore } from "@/store/tempResultStore";
import { handleGameSync, handleSocketError } from "@/socket/handlers";
import { deleteImageByUrl } from "@/lib/cloudinary";
import { attempt } from "@/lib/rateLimit";
import { DefaultThirdWheelSettings, type ThirdWheelGameDTO } from "@/types/thirdWheel";
import type { CalloutsGameDTO } from "@/types/callouts";

const ROOT = path.resolve(import.meta.dirname, "..");

function makeCalloutsDTO(status: CalloutsGameDTO["status"]): CalloutsGameDTO {
  return {
    id: "c-1",
    mode: "CALLOUTS",
    status,
    hostId: "u1",
    createdAt: 1000,
    players: [],
    settings: { categories: ["AGENTS"], turnTimeSec: -1 },
  };
}

function makeThirdWheelDTO(status: ThirdWheelGameDTO["status"]): ThirdWheelGameDTO {
  return {
    id: "tw-1",
    mode: "THIRD_WHEEL",
    status,
    hostId: "u1",
    createdAt: 1000,
    players: [],
    settings: DefaultThirdWheelSettings,
  };
}

beforeEach(() => {
  destroyMock.mockClear();
  toastErrorMock.mockClear();
  toastWarningMock.mockClear();
  slidingWindowAttemptMock.mockReset();
  usePartyStore.getState().clearParty();
  useGameStore.getState().clearGame();
  useCalloutsStore.getState().clearGame();
  useThirdWheelStore.getState().clearGame();
  useTempResultStore.getState().clearTempResultGame();
});

describe("usePartyStore chat isolation", () => {
  it("preserves messages for same party id and clears on switch, null, or clearParty", () => {
    const store = usePartyStore.getState();
    store.setParty({
      id: "party-a",
      leaderId: "u1",
      members: [{ id: "u1", name: "Alice" }],
      createdAt: 1,
    });
    store.addPartyMessage({
      id: "m1",
      sender: "Alice",
      time: "12:00",
      text: "hi",
      colorClass: "text-white",
      avatar: "/a.png",
    });

    store.setParty({
      id: "party-a",
      leaderId: "u1",
      members: [
        { id: "u1", name: "Alice" },
        { id: "u2", name: "Bob" },
      ],
      createdAt: 1,
    });
    expect(usePartyStore.getState().partyMessages).toHaveLength(1);

    store.setParty({
      id: "party-b",
      leaderId: "u2",
      members: [{ id: "u2", name: "Bob" }],
      createdAt: 2,
    });
    expect(usePartyStore.getState().partyMessages).toHaveLength(0);

    store.addPartyMessage({
      id: "m2",
      sender: "Bob",
      time: "12:01",
      text: "hey",
      colorClass: "text-white",
      avatar: "/b.png",
    });
    store.setParty(null);
    expect(usePartyStore.getState().partyMessages).toHaveLength(0);
  });
});

describe("handleGameSync and handleSocketError", () => {
  it("does not redirect on FINISHED Callouts/Third Wheel syncs", () => {
    const push = vi.fn();
    handleGameSync(makeCalloutsDTO("FINISHED"), { pathname: "/lobby", router: { push } });
    handleGameSync(makeThirdWheelDTO("FINISHED"), { pathname: "/lobby", router: { push } });
    expect(push).not.toHaveBeenCalled();
  });

  it("clears tempResultGame and redirects on PLAYING Callouts/Third Wheel syncs", () => {
    const push = vi.fn();
    useTempResultStore.getState().setTempResultGame({
      id: "ga-old",
      mode: "GUESS_AGENT",
      status: "FINISHED",
      hostId: "u1",
      createdAt: 1,
      players: [],
      settings: {
        questionMode: "PRESET",
        difficulty: "BALANCED",
        maxNos: 5,
        maxGuesses: 1,
        questionCount: 10,
        timePerRound: -1,
      },
    });

    handleGameSync(makeCalloutsDTO("PLAYING"), { pathname: "/lobby", router: { push } });
    expect(useTempResultStore.getState().tempResultGame).toBeNull();
    expect(push).toHaveBeenCalledWith("/p/callouts");

    push.mockClear();
    handleGameSync(makeThirdWheelDTO("PLAYING"), { pathname: "/lobby", router: { push } });
    expect(push).toHaveBeenCalledWith("/p/third-wheel");
  });

  it("suppresses PLAYER_NOT_IN_GAME and clears party on USER_NOT_IN_PARTY", () => {
    handleSocketError({ errorCode: "PLAYER_NOT_IN_GAME", message: "Player is not in a game" });
    expect(toastErrorMock).not.toHaveBeenCalled();

    usePartyStore.getState().setParty({
      id: "p1",
      leaderId: "u1",
      members: [{ id: "u1", name: "Alice" }],
      createdAt: 1,
    });
    handleSocketError({ errorCode: "USER_NOT_IN_PARTY", message: "User not in party" });
    expect(usePartyStore.getState().party).toBeNull();
    expect(toastErrorMock).toHaveBeenCalledWith("User not in party");
  });
});

describe("deleteImageByUrl ownership enforcement", () => {
  it("blocks deleting another user's avatar and allows deleting own avatar", async () => {
    await deleteImageByUrl(
      "https://res.cloudinary.com/demo/image/upload/v123/valoguess/users_avatars/victim_avatar.webp",
      "attacker",
    );
    expect(destroyMock).not.toHaveBeenCalled();

    await deleteImageByUrl(
      "https://res.cloudinary.com/demo/image/upload/v123/valoguess/users_avatars/userA_avatar.webp",
      "userA",
    );
    expect(destroyMock).toHaveBeenCalledWith("valoguess/users_avatars/userA_avatar", {
      invalidate: true,
    });
  });
});

describe("rateLimit attempt helper", () => {
  it("handles allow, deny, and Redis error fail-open", async () => {
    slidingWindowAttemptMock.mockResolvedValueOnce([1, 9, 1]);
    const allowed = await attempt("test:key", { maxRequests: 10, windowSeconds: 10 });
    expect(allowed).toEqual({
      allowed: true,
      remaining: 9,
      limit: 10,
      retryAfter: null,
    });

    slidingWindowAttemptMock.mockResolvedValueOnce([0, 0, 10]);
    const denied = await attempt("test:key", { maxRequests: 10, windowSeconds: 10 });
    expect(denied.allowed).toBe(false);
    expect(denied.retryAfter).toBeGreaterThanOrEqual(1);

    slidingWindowAttemptMock.mockRejectedValueOnce(new Error("Redis down"));
    const failOpen = await attempt("test:key", { maxRequests: 10, windowSeconds: 10 });
    expect(failOpen.allowed).toBe(true);
  });
});

describe("Pass 4 hygiene invariants", () => {
  it("confirms deleted dead files and assets stay removed", () => {
    const removed = [
      "src/components/ui/card.tsx",
      "src/components/ui/label.tsx",
      "src/components/ui/separator.tsx",
      "src/utils/ApiError.ts",
      "src/utils/ApiResponse.ts",
      "public/agents.zip",
      "public/bg/bg1.webp",
      "public/bg/bg3.webp",
    ];
    for (const rel of removed) {
      expect(fs.existsSync(path.join(ROOT, rel)), `Should be deleted: ${rel}`).toBe(false);
    }
  });

  it("confirms globals.css uses @theme inline with non-cyclic font variables", () => {
    const css = fs.readFileSync(path.join(ROOT, "src/app/globals.css"), "utf8");
    expect(css).toContain("@theme inline");
    expect(css).toContain("--font-archivo");
    expect(css).toContain("--font-inter");
    expect(css).toContain("--font-jetbrains-mono");
    expect(css).not.toContain("bg-protocol-grid");
    expect(css).not.toContain("clip-notch-tr");
    expect(css).not.toContain("clip-notch-both");
    expect(css).not.toContain("clip-tag");
  });
});
