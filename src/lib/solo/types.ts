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

export type EndlessSoloMode =
  | "IMPOSTER_ENDLESS"
  | "MAP_CALLOUTS"
  | "ABILITY_BLITZ"
  | "KILL_OR_TAG";

export type MapCalloutPlayStyle = "PINPOINT" | "CHOICE";

export interface MapCalloutEntry {
  id: string;
  mapId: string;
  mapName: string;
  name: string;
  zone: "A Site" | "B Site" | "C Site" | "Mid" | "Attack" | "Defense";
  x: number;
  y: number;
  radius: number;
  difficulty: "easy" | "medium" | "hard";
  minimapPath: string;
}

export interface MapCalloutClearedInfo {
  roundIndex: number;
  mapName: string;
  calloutName: string;
  zone: string;
  pointsEarned: number;
  distance: number | null;
  heartRestored: boolean;
}

export interface MapCalloutGuessReveal {
  roundIndex: number;
  mapId: string;
  mapName: string;
  minimapPath: string;
  hasAssetPlaceholder: boolean;
  calloutName: string;
  zone: string;
  guessX: number;
  guessY: number;
  targetX: number;
  targetY: number;
  distance: number;
  metersOff: number;
  threshold: number;
  pointsEarned: number;
  maxPoints: number;
  hit: boolean;
  heartRestored: boolean;
}

export interface MapCalloutsState {
  currentRound: number;
  heartsRemaining: number;
  combo: number;
  recentCalloutIds: string[];
  lastCleared: MapCalloutClearedInfo | null;
  lastGuess: MapCalloutGuessReveal | null;
}

export interface MapCalloutsPublicView {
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
  style: MapCalloutPlayStyle;
  mapId: string;
  mapName: string;
  minimapPath: string;
  hasAssetPlaceholder: boolean;
  targetCalloutName: string | null;
  targetZone: string | null;
  pinPosition: { x: number; y: number } | null;
  options: { id: string; name: string }[] | null;
  maxRoundPoints: number;
  lastCleared: MapCalloutClearedInfo | null;
  lastGuess: MapCalloutGuessReveal | null;
  failedRound: {
    roundIndex: number;
    mapName: string;
    calloutName: string;
    zone: string;
    x: number;
    y: number;
  } | null;
  personalBest: EndlessPersonalBest;
  isNewBest: boolean;
  shareText: string | null;
}

export interface AgentAbilityEntry {
  id: string;
  agentId: string;
  slot: "C" | "Q" | "E" | "X";
  name: string;
  shortHint: string;
  iconPath: string;
  difficulty: "easy" | "medium" | "hard";
}

export interface AbilityBlitzClearedInfo {
  roundIndex: number;
  abilityId: string;
  abilityName: string;
  slot: "C" | "Q" | "E" | "X";
  agentId: string;
  pointsEarned: number;
  heartRestored: boolean;
}

export interface AbilityBlitzState {
  currentRound: number;
  heartsRemaining: number;
  combo: number;
  currentRoundWrongPicks: string[];
  recentAbilityIds: string[];
  lastCleared: AbilityBlitzClearedInfo | null;
}

export interface AbilityBlitzPublicView {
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
  iconPath: string;
  slot: "C" | "Q" | "E" | "X" | null;
  abilityName: string | null;
  shortHint: string | null;
  options: string[];
  wrongPicks: string[];
  lastCleared: AbilityBlitzClearedInfo | null;
  failedRound: {
    roundIndex: number;
    abilityName: string;
    slot: "C" | "Q" | "E" | "X";
    agentId: string;
    shortHint: string;
  } | null;
  personalBest: EndlessPersonalBest;
  isNewBest: boolean;
  shareText: string | null;
}

export type KillOrTagScenarioKind = "DAMAGE" | "ECONOMY";
export type KillOrTagAnswer = "DEAD" | "ALIVE" | "YES" | "NO";

export interface KillOrTagClearedInfo {
  roundIndex: number;
  kind: KillOrTagScenarioKind;
  prompt: string;
  correctAnswer: KillOrTagAnswer;
  explanation: string;
  pointsEarned: number;
  heartRestored: boolean;
}

export interface KillOrTagOutcomeInfo {
  roundIndex: number;
  kind: KillOrTagScenarioKind;
  prompt: string;
  userAnswer: KillOrTagAnswer;
  correctAnswer: KillOrTagAnswer;
  explanation: string;
  pointsEarned: number;
  correct: boolean;
  heartRestored: boolean;
}

export interface KillOrTagState {
  currentRound: number;
  heartsRemaining: number;
  combo: number;
  lastCleared: KillOrTagClearedInfo | null;
  lastOutcome: KillOrTagOutcomeInfo | null;
}

export interface KillOrTagPublicView {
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
  kind: KillOrTagScenarioKind;
  title: string;
  prompt: string;
  meta: Record<string, string | number>;
  answerChoices: KillOrTagAnswer[];
  lastCleared: KillOrTagClearedInfo | null;
  lastOutcome: KillOrTagOutcomeInfo | null;
  failedRound: {
    roundIndex: number;
    kind: KillOrTagScenarioKind;
    prompt: string;
    correctAnswer: KillOrTagAnswer;
    explanation: string;
  } | null;
  personalBest: EndlessPersonalBest;
  isNewBest: boolean;
  shareText: string | null;
}

export interface EndlessOverallLeaderboardEntry {
  userId: string;
  name: string;
  username: string;
  image: string | null;
  banner: string | null;
  tagline: string | null;
  totalBestRounds: number;
  totalBestScore: number;
  modesPlayed: number;
  modeRounds: Record<EndlessSoloMode, number>;
}
