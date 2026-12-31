export type SoloMode = "DAILY_CASEFILE" | "DAILY_IMPOSTER";

export type SoloAttemptStatus = "IN_PROGRESS" | "WON" | "LOST";

export type SoloRankTier =
  | "RADIANT"
  | "IMMORTAL"
  | "DIAMOND"
  | "GOLD"
  | "UNRANKED";

export interface SoloStreakStats {
  currentStreak: number;
  bestStreak: number;
  totalPlayed: number;
  totalWon: number;
  winRate: number;
  averageScore: number;
}

export interface CasefileQuestionItem {
  id: string;
  label: string;
  category: string;
  difficulty: "low" | "medium" | "high";
  description: string;
}

export interface CasefileAskedEntry {
  questionId: string;
  label: string;
  answer: "YES" | "NO";
}

export interface CasefileAttemptState {
  asked: CasefileAskedEntry[];
  guesses: string[];
}

export interface CasefilePublicView {
  mode: "DAILY_CASEFILE";
  dateKey: string;
  puzzleNumber: number;
  nextResetAt: string;
  status: SoloAttemptStatus;
  maxQuestions: number;
  maxGuesses: number;
  questionsUsed: number;
  guessesUsed: number;
  deck: CasefileQuestionItem[];
  asked: CasefileAskedEntry[];
  guesses: string[];
  secretAgentId: string | null;
  score: number;
  rankTier: SoloRankTier;
  shareText: string | null;
  streak: SoloStreakStats;
}

export interface ImposterRoundResult {
  roundIndex: number;
  agentIds: string[];
  wrongPicks: string[];
  cleared: boolean;
  imposterAgentId: string | null;
  ruleLabel: string | null;
  ruleCategory: string | null;
  difficulty: "easy" | "medium" | "hard";
}

export interface ImposterAttemptState {
  currentRound: number;
  heartsRemaining: number;
  roundPicks: Record<string, string[]>;
  clearedRounds: number[];
}

export interface ImposterPublicView {
  mode: "DAILY_IMPOSTER";
  dateKey: string;
  puzzleNumber: number;
  nextResetAt: string;
  status: SoloAttemptStatus;
  totalRounds: number;
  maxHearts: number;
  heartsRemaining: number;
  currentRound: number;
  rounds: ImposterRoundResult[];
  score: number;
  rankTier: SoloRankTier;
  shareText: string | null;
  streak: SoloStreakStats;
}

export interface SoloCommunityStats {
  totalPlayers: number;
  totalWon: number;
  solveRatePct: number;
  avgScore: number;
}

export interface SoloLeaderboardEntry {
  userId: string;
  name: string;
  username: string;
  image: string | null;
  banner: string | null;
  tagline: string | null;
  status: SoloAttemptStatus;
  score: number;
  attemptsUsed: number;
  completedAt: string | null;
}

export interface SoloHubModeSummary {
  mode: SoloMode;
  dateKey: string;
  puzzleNumber: number;
  status: SoloAttemptStatus;
  score: number;
  rankTier: SoloRankTier;
  streak: SoloStreakStats;
  community: SoloCommunityStats;
}

export interface SoloDailyHub {
  dateKey: string;
  nextResetAt: string;
  isAnonymous: boolean;
  casefile: SoloHubModeSummary;
  imposter: SoloHubModeSummary;
}

export type EndlessRunStatus = "IN_PROGRESS" | "FINISHED";

export interface EndlessImposterClearedInfo {
  roundIndex: number;
  agentIds: string[];
  imposterAgentId: string;
  ruleLabel: string;
  ruleCategory: string;
  pointsEarned: number;
  heartRestored: boolean;
}

export interface EndlessImposterState {
  currentRound: number;
  heartsRemaining: number;
  combo: number;
  currentRoundWrongPicks: string[];
  recentTraitIds: string[];
  recentImposterIds: string[];
  lastCleared: EndlessImposterClearedInfo | null;
}

export interface EndlessPersonalBest {
  bestScore: number;
  bestRounds: number;
  bestCombo: number;
  totalRuns: number;
}

export interface EndlessImposterPublicView {
  runId: string;
  status: EndlessRunStatus;
  currentRound: number;
  roundsCleared: number;
  maxHearts: number;
  heartsRemaining: number;
  score: number;
  combo: number;
  bestCombo: number;
  difficulty: "easy" | "medium" | "hard";
  agentIds: string[];
  wrongPicks: string[];
  lastCleared: EndlessImposterClearedInfo | null;
  failedRound: {
    roundIndex: number;
    agentIds: string[];
    imposterAgentId: string;
    ruleLabel: string;
  } | null;
  personalBest: EndlessPersonalBest;
  isNewBest: boolean;
  shareText: string | null;
}

export interface EndlessLeaderboardEntry {
  userId: string;
  name: string;
  username: string;
  image: string | null;
  banner: string | null;
  tagline: string | null;
  score: number;
  roundsCleared: number;
  bestCombo: number;
  completedAt: string | null;
}
