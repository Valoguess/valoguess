import { createPrng, hashSeed } from "./prng";
import type {
  EndlessPersonalBest,
  EndlessRunStatus,
  KillOrTagAnswer,
  KillOrTagPublicView,
  KillOrTagScenarioKind,
  KillOrTagState,
} from "./types";

export const KILL_OR_TAG_MAX_HEARTS = 3;
export const KILL_OR_TAG_HEART_MILESTONE = 10;

interface DamageRange {
  minM: number;
  maxM: number;
  head: number;
  body: number;
  leg: number;
}

interface WeaponProfile {
  name: string;
  ranges: DamageRange[];
}

export const WEAPON_DAMAGE_PROFILES: readonly WeaponProfile[] = [
  {
    name: "Vandal",
    ranges: [{ minM: 0, maxM: 50, head: 160, body: 40, leg: 34 }],
  },
  {
    name: "Phantom",
    ranges: [
      { minM: 0, maxM: 20, head: 156, body: 39, leg: 33 },
      { minM: 20, maxM: 50, head: 140, body: 35, leg: 29 },
    ],
  },
  {
    name: "Guardian",
    ranges: [{ minM: 0, maxM: 50, head: 195, body: 65, leg: 49 }],
  },
  {
    name: "Bulldog",
    ranges: [{ minM: 0, maxM: 50, head: 115, body: 35, leg: 29 }],
  },
  {
    name: "Sheriff",
    ranges: [
      { minM: 0, maxM: 30, head: 159, body: 55, leg: 46 },
      { minM: 30, maxM: 50, head: 145, body: 50, leg: 42 },
    ],
  },
  {
    name: "Ghost",
    ranges: [
      { minM: 0, maxM: 30, head: 105, body: 30, leg: 25 },
      { minM: 30, maxM: 50, head: 87, body: 25, leg: 21 },
    ],
  },
  {
    name: "Classic",
    ranges: [
      { minM: 0, maxM: 30, head: 78, body: 26, leg: 22 },
      { minM: 30, maxM: 50, head: 66, body: 22, leg: 18 },
    ],
  },
  {
    name: "Frenzy",
    ranges: [
      { minM: 0, maxM: 20, head: 78, body: 26, leg: 22 },
      { minM: 20, maxM: 50, head: 63, body: 21, leg: 17 },
    ],
  },
  {
    name: "Spectre",
    ranges: [
      { minM: 0, maxM: 15, head: 78, body: 26, leg: 22 },
      { minM: 15, maxM: 30, head: 66, body: 22, leg: 18 },
      { minM: 30, maxM: 50, head: 60, body: 20, leg: 17 },
    ],
  },
  {
    name: "Stinger",
    ranges: [
      { minM: 0, maxM: 15, head: 67, body: 27, leg: 22 },
      { minM: 15, maxM: 50, head: 62, body: 25, leg: 21 },
    ],
  },
  {
    name: "Marshal",
    ranges: [{ minM: 0, maxM: 50, head: 202, body: 101, leg: 85 }],
  },
  {
    name: "Outlaw",
    ranges: [{ minM: 0, maxM: 50, head: 238, body: 140, leg: 119 }],
  },
  {
    name: "Operator",
    ranges: [{ minM: 0, maxM: 50, head: 255, body: 150, leg: 120 }],
  },
  {
    name: "Ares",
    ranges: [
      { minM: 0, maxM: 30, head: 72, body: 30, leg: 25 },
      { minM: 30, maxM: 50, head: 67, body: 28, leg: 23 },
    ],
  },
  {
    name: "Odin",
    ranges: [
      { minM: 0, maxM: 30, head: 95, body: 38, leg: 32 },
      { minM: 30, maxM: 50, head: 77, body: 31, leg: 26 },
    ],
  },
];

const ARMOR_TIERS = [
  { label: "No Armor", hp: 100 },
  { label: "Light Shield", hp: 125 },
  { label: "Heavy Shield", hp: 150 },
] as const;

export interface GeneratedKillOrTagRound {
  roundIndex: number;
  kind: KillOrTagScenarioKind;
  difficulty: "easy" | "medium" | "hard";
  title: string;
  prompt: string;
  meta: Record<string, string | number>;
  answerChoices: KillOrTagAnswer[];
  correctAnswer: KillOrTagAnswer;
  explanation: string;
}

export function getKillOrTagDifficulty(
  roundIndex: number,
): "easy" | "medium" | "hard" {
  if (roundIndex < 4) return "easy";
  if (roundIndex < 10) return "medium";
  return "hard";
}

export function createInitialKillOrTagState(): KillOrTagState {
  return {
    currentRound: 0,
    heartsRemaining: KILL_OR_TAG_MAX_HEARTS,
    combo: 0,
    lastCleared: null,
    lastOutcome: null,
  };
}

function isKillOrTagAnswer(val: unknown): val is KillOrTagAnswer {
  return val === "DEAD" || val === "ALIVE" || val === "YES" || val === "NO";
}

function parseLastOutcome(raw: unknown): KillOrTagState["lastOutcome"] {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (
    typeof o.roundIndex === "number" &&
    (o.kind === "DAMAGE" || o.kind === "ECONOMY") &&
    typeof o.prompt === "string" &&
    isKillOrTagAnswer(o.userAnswer) &&
    isKillOrTagAnswer(o.correctAnswer) &&
    typeof o.explanation === "string" &&
    typeof o.pointsEarned === "number" &&
    typeof o.correct === "boolean" &&
    typeof o.heartRestored === "boolean"
  ) {
    return {
      roundIndex: o.roundIndex,
      kind: o.kind,
      prompt: o.prompt,
      userAnswer: o.userAnswer,
      correctAnswer: o.correctAnswer,
      explanation: o.explanation,
      pointsEarned: o.pointsEarned,
      correct: o.correct,
      heartRestored: o.heartRestored,
    };
  }
  return null;
}

export function parseKillOrTagState(
  raw: Record<string, unknown> | null | undefined,
): KillOrTagState {
  const currentRound =
    typeof raw?.currentRound === "number" && Number.isFinite(raw.currentRound)
      ? Math.max(0, Math.trunc(raw.currentRound))
      : 0;
  const heartsRemaining =
    typeof raw?.heartsRemaining === "number" &&
    Number.isFinite(raw.heartsRemaining)
      ? Math.max(
          0,
          Math.min(KILL_OR_TAG_MAX_HEARTS, Math.trunc(raw.heartsRemaining)),
        )
      : KILL_OR_TAG_MAX_HEARTS;
  const combo =
    typeof raw?.combo === "number" && Number.isFinite(raw.combo)
      ? Math.max(0, Math.trunc(raw.combo))
      : 0;

  let lastCleared: KillOrTagState["lastCleared"] = null;
  if (raw?.lastCleared && typeof raw.lastCleared === "object") {
    const c = raw.lastCleared as Record<string, unknown>;
    if (
      typeof c.roundIndex === "number" &&
      (c.kind === "DAMAGE" || c.kind === "ECONOMY") &&
      typeof c.prompt === "string" &&
      isKillOrTagAnswer(c.correctAnswer) &&
      typeof c.explanation === "string" &&
      typeof c.pointsEarned === "number" &&
      typeof c.heartRestored === "boolean"
    ) {
      lastCleared = {
        roundIndex: c.roundIndex,
        kind: c.kind,
        prompt: c.prompt,
        correctAnswer: c.correctAnswer,
        explanation: c.explanation,
        pointsEarned: c.pointsEarned,
        heartRestored: c.heartRestored,
      };
    }
  }

  return {
    currentRound,
    heartsRemaining,
    combo,
    lastCleared,
    lastOutcome: parseLastOutcome(raw?.lastOutcome),
  };
}

function generateDamageScenario(
  rng: () => number,
  roundIndex: number,
  difficulty: "easy" | "medium" | "hard",
): GeneratedKillOrTagRound {
  const weapon =
    WEAPON_DAMAGE_PROFILES[Math.floor(rng() * WEAPON_DAMAGE_PROFILES.length)]!;
  const range = weapon.ranges[Math.floor(rng() * weapon.ranges.length)]!;
  const armor = ARMOR_TIERS[Math.floor(rng() * ARMOR_TIERS.length)]!;

  const distanceM =
    range.minM === 0 && range.maxM === 50
      ? 10 + Math.floor(rng() * 30)
      : range.minM + 2 + Math.floor(rng() * Math.max(1, range.maxM - range.minM - 3));

  let head = 0;
  let body = 0;
  let leg = 0;

  if (weapon.name === "Operator" || weapon.name === "Outlaw" || weapon.name === "Marshal") {
    if (rng() < 0.5) {
      body = 1;
    } else {
      leg = 1;
    }
  } else {
    const startWithHead = rng() < 0.35;
    if (startWithHead) {
      head = 1;
      if (range.head < armor.hp && rng() < 0.7) {
        body = 1;
      }
    } else {
      const approxBodyToKill = Math.ceil(armor.hp / range.body);
      const offset = rng() < 0.5 ? -1 : 0;
      body = Math.max(1, Math.min(5, approxBodyToKill + offset));
      if (rng() < 0.65) {
        leg = 1;
      }
    }
  }

  const totalDamage = head * range.head + body * range.body + leg * range.leg;
  const dead = totalDamage >= armor.hp;

  const hitParts: string[] = [];
  if (head > 0) hitParts.push(`${head} head`);
  if (body > 0) hitParts.push(`${body} body`);
  if (leg > 0) hitParts.push(`${leg} leg`);

  const distanceLabel =
    range.minM === 0 && range.maxM === 50
      ? `${distanceM}m`
      : `${distanceM}m (${range.minM}–${range.maxM}m)`;

  const breakdownParts: string[] = [];
  if (head > 0) breakdownParts.push(`${head}×${range.head}`);
  if (body > 0) breakdownParts.push(`${body}×${range.body}`);
  if (leg > 0) breakdownParts.push(`${leg}×${range.leg}`);

  const remaining = armor.hp - totalDamage;

  return {
    roundIndex,
    kind: "DAMAGE",
    difficulty,
    title: "Kill or Tag?",
    prompt: `${weapon.name} at ${distanceLabel} vs ${armor.label} (${armor.hp} HP): ${hitParts.join(" + ")}. Dead or alive?`,
    meta: {
      weapon: weapon.name,
      distanceM,
      armor: armor.label,
      hp: armor.hp,
      head,
      body,
      leg,
    },
    answerChoices: ["DEAD", "ALIVE"],
    correctAnswer: dead ? "DEAD" : "ALIVE",
    explanation: `${breakdownParts.join(" + ")} = ${totalDamage} dmg vs ${armor.hp} HP (${dead ? "lethal" : `${remaining} HP left`}).`,
  };
}

function generateEconomyScenario(
  rng: () => number,
  roundIndex: number,
  difficulty: "easy" | "medium" | "hard",
): GeneratedKillOrTagRound {
  const lossBonuses = [1900, 2400, 2900] as const;
  const lossBonus = lossBonuses[Math.floor(rng() * lossBonuses.length)]!;
  const currentCredits = 200 + Math.floor(rng() * 14) * 100;
  const kills = Math.floor(rng() * 3);
  const planted = rng() < 0.5;
  const targetCost = 3900;

  const nextCredits = Math.min(
    9000,
    currentCredits + lossBonus + kills * 200 + (planted ? 300 : 0),
  );
  const canFullBuy = nextCredits >= targetCost;

  return {
    roundIndex,
    kind: "ECONOMY",
    difficulty,
    title: "Full Buy Next?",
    prompt: `You have ${currentCredits} cr, lose the round (${lossBonus} loss bonus), get ${kills} ${kills === 1 ? "kill" : "kills"}${planted ? ", and plant the Spike (+300)" : ""}. Can you afford Rifle + Heavy (3900 cr) next round?`,
    meta: {
      currentCredits,
      lossBonus,
      kills,
      planted: planted ? "Yes" : "No",
      targetCost,
    },
    answerChoices: ["YES", "NO"],
    correctAnswer: canFullBuy ? "YES" : "NO",
    explanation: `${currentCredits} + ${lossBonus}${kills > 0 ? ` + ${kills * 200}` : ""}${planted ? " + 300" : ""} = ${nextCredits} cr vs 3900 cr (${canFullBuy ? `${nextCredits - targetCost} spare` : `${targetCost - nextCredits} short`}).`,
  };
}

export function generateKillOrTagRound(
  seed: string,
  roundIndex: number,
): GeneratedKillOrTagRound {
  const rng = createPrng(hashSeed(`${seed}:kt:${roundIndex}`));
  const difficulty = getKillOrTagDifficulty(roundIndex);
  const useEconomy = roundIndex % 3 === 2;
  if (useEconomy) {
    return generateEconomyScenario(rng, roundIndex, difficulty);
  }
  return generateDamageScenario(rng, roundIndex, difficulty);
}

export function computeKillOrTagPoints(
  difficulty: "easy" | "medium" | "hard",
  comboAfterCatch: number,
): number {
  const base = difficulty === "hard" ? 180 : difficulty === "medium" ? 130 : 90;
  const mult = 1 + Math.min(Math.max(0, comboAfterCatch - 1), 4) * 0.25;
  return Math.round(base * mult);
}

export function buildKillOrTagShareText(
  roundsCleared: number,
  score: number,
  bestCombo: number,
): string {
  return [
    `ValoGuess Kill or Tag?`,
    `${roundsCleared} ${roundsCleared === 1 ? "call" : "calls"} right · ${score} pts`,
    `Best combo: ${bestCombo}x`,
    `https://valoguess.fun/lobby?mode=solo`,
  ].join("\n");
}

export function toKillOrTagPublicView(params: {
  runId: string;
  seed: string;
  status: EndlessRunStatus;
  roundsCleared: number;
  score: number;
  bestCombo: number;
  state: KillOrTagState;
  personalBest: EndlessPersonalBest;
  isNewBest?: boolean;
}): KillOrTagPublicView {
  const {
    runId,
    seed,
    status,
    roundsCleared,
    score,
    bestCombo,
    state,
    personalBest,
    isNewBest = false,
  } = params;
  const round = generateKillOrTagRound(seed, state.currentRound);

  return {
    runId,
    status,
    currentRound: state.currentRound,
    roundsCleared,
    maxHearts: KILL_OR_TAG_MAX_HEARTS,
    heartsRemaining: state.heartsRemaining,
    score,
    combo: state.combo,
    bestCombo,
    difficulty: round.difficulty,
    kind: round.kind,
    title: round.title,
    prompt: round.prompt,
    meta: round.meta,
    answerChoices: round.answerChoices,
    lastCleared: state.lastCleared,
    lastOutcome: state.lastOutcome,
    failedRound:
      status === "FINISHED"
        ? state.lastOutcome
          ? {
              roundIndex: state.lastOutcome.roundIndex,
              kind: state.lastOutcome.kind,
              prompt: state.lastOutcome.prompt,
              correctAnswer: state.lastOutcome.correctAnswer,
              explanation: state.lastOutcome.explanation,
            }
          : {
              roundIndex: round.roundIndex,
              kind: round.kind,
              prompt: round.prompt,
              correctAnswer: round.correctAnswer,
              explanation: round.explanation,
            }
        : null,
    personalBest,
    isNewBest,
    shareText:
      status === "FINISHED"
        ? buildKillOrTagShareText(roundsCleared, score, bestCombo)
        : null,
  };
}
