export type CalloutsWordCategory =
  | "AGENTS"
  | "MAPS"
  | "WEAPONS"
  | "ABILITIES"
  | "TERMS"
  | "VCT";

export type CalloutsTeam = "ATTACK" | "DEFENSE";
export type CalloutsRole = "IGL" | "OPERATIVE";
export type CalloutsCardColor = "ATTACK" | "DEFENSE" | "NEUTRAL" | "SPIKE";
export type CalloutsPhase = "CLUE" | "GUESS";

export interface CalloutsSettings {
  categories: CalloutsWordCategory[];
  turnTimeSec: number;
}

export const DefaultCalloutsSettings: CalloutsSettings = {
  categories: ["AGENTS", "MAPS", "WEAPONS", "ABILITIES", "TERMS"],
  turnTimeSec: -1,
};

export interface CalloutsPlayerDTO {
  id: string;
  name: string;
  team: CalloutsTeam;
  role: CalloutsRole;
}

export interface CalloutsCardDTO {
  index: number;
  word: string;
  category: CalloutsWordCategory;
  color: CalloutsCardColor | null;
  revealed: boolean;
  revealedBy?: string;
}

export interface CalloutsClue {
  word: string;
  count: number;
  givenBy: string;
  team: CalloutsTeam;
  timestamp: number;
}

export interface CalloutsLogEntry {
  id: string;
  type: "CLUE" | "REVEAL" | "TURN_END" | "WIN";
  team: CalloutsTeam;
  actorId?: string;
  actorName?: string;
  clueWord?: string;
  clueCount?: number;
  cardWord?: string;
  cardColor?: CalloutsCardColor;
  timestamp: number;
}

export interface CalloutsResult {
  result: "WIN";
  winnerTeam: CalloutsTeam;
  reason: "ALL_FOUND" | "SPIKE" | "FORFEIT";
}

export interface CalloutsGameDTO {
  id: string;
  mode: "CODENAMES";
  status: "WAITING" | "STARTING" | "PLAYING" | "FINISHED";
  hostId: string;
  createdAt: number;
  startedAt?: number;
  endedAt?: number;
  players: CalloutsPlayerDTO[];
  settings: CalloutsSettings;
  state?: {
    startingTeam: CalloutsTeam;
    activeTeam: CalloutsTeam;
    phase: CalloutsPhase;
    turnNumber: number;
    turnEndTime?: number | null;
    cards: CalloutsCardDTO[];
    attackRemaining: number;
    defenseRemaining: number;
    currentClue?: CalloutsClue;
    guessesLeft: number;
    guessesMadeThisTurn: number;
    cardMarks?: Record<string, string[]>;
    log: CalloutsLogEntry[];
    result?: CalloutsResult;
  };
}
