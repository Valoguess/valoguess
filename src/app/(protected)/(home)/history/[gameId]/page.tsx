import Link from "next/link";
import { headers as getHeaders } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Crown,
  Disc3,
  Shield,
  Skull,
  Swords,
  Trophy,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getPlayerMatchById } from "@/services/game";
import { getAgentById, getQuestionLabel } from "@/lib/data";
import { AgentPortrait } from "@/components/AgentPortrait";
import type { ThirdWheelRoundSummary } from "@/types/thirdWheel";
import { ResultProfileSidebar } from "@/app/(protected)/game/_components/ResultProfileSidebar";
import { ResultFaceOff } from "@/app/(protected)/game/_components/ResultFaceOff";
import { ResultTimelineSidebar } from "@/app/(protected)/game/_components/ResultTimelineSidebar";
import type { TimelineEvent } from "@/app/(protected)/game/_hooks/useResultData";
import { cn } from "@/lib/utils";
import type { MatchHistorySummary } from "../_components/MatchHistoryCard";

interface MatchSummaryPageProps {
  params: Promise<{ gameId: string }>;
}

interface SavedHistoryEntry {
  questionId?: string;
  questionText?: string;
  askedBy?: string;
  answer?: string;
  type?: string;
  guess?: string;
}

interface SavedCalloutsCard {
  index: number;
  word: string;
  color: "ATTACK" | "DEFENSE" | "NEUTRAL" | "SPIKE";
  revealed: boolean;
}

interface SavedCalloutsLogEntry {
  id: string;
  type: "CLUE" | "REVEAL" | "TURN_END" | "WIN";
  team: "ATTACK" | "DEFENSE";
  actorName?: string;
  clueWord?: string;
  clueCount?: number;
  cardWord?: string;
  cardColor?: "ATTACK" | "DEFENSE" | "NEUTRAL" | "SPIKE";
}

function formatDuration(startedAt: Date | null, endedAt: Date | null): string {
  if (!startedAt || !endedAt) return "—";
  const diffSec = Math.max(
    0,
    Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000),
  );
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

function formatPlayedDate(date: Date | null): string {
  if (!date) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatReasonText(reason?: string): string {
  switch (reason) {
    case "SPIKE":
      return "Spike triggered";
    case "FORFEIT":
      return "Match forfeited";
    case "ALL_FOUND":
    default:
      return "All cards found";
  }
}

function buildGuessAgentTimeline(
  history: SavedHistoryEntry[],
  myUserId: string,
  isVictory: boolean,
  isTie: boolean,
): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  history.forEach((item, idx) => {
    const label = `T${idx + 1}`;
    const isMe = item.askedBy === myUserId;

    if (item.type === "GUESS" || item.guess) {
      events.push({
        id: `guess-${idx}`,
        kind: "guessed",
        actor: isMe ? "you" : "opponent",
        text: item.guess || "Submitted a final guess",
        time: label,
      });
      return;
    }

    const questionText =
      item.questionText ||
      (item.questionId ? getQuestionLabel(item.questionId) : "Asked a question");

    events.push({
      id: `ask-${idx}`,
      kind: "asked",
      actor: isMe ? "you" : "opponent",
      text: questionText,
      time: label,
    });

    if (item.answer) {
      const normalized = String(item.answer).toUpperCase();
      events.push({
        id: `ans-${idx}`,
        kind: normalized === "YES" ? "answered-yes" : "answered-no",
        actor: isMe ? "opponent" : "you",
        text: normalized === "YES" ? "Yes" : "No",
        time: label,
      });
    }
  });

  if (events.length > 0) {
    events.push({
      id: "final-result",
      kind: isTie ? "system-win" : isVictory ? "system-win" : "system-lose",
      actor: "system",
      text: isTie
        ? "Match ended in a draw."
        : isVictory
          ? "Victory — you out-deduced your rival."
          : "Defeat — your rival guessed first.",
      time: "End",
    });
  }

  return events;
}

export default async function MatchSummaryPage({
  params,
}: MatchSummaryPageProps) {
  const { gameId } = await params;
  const session = await auth.api.getSession({ headers: await getHeaders() });
  const userId = session?.user?.id;

  if (!userId) {
    notFound();
  }

  const match = await getPlayerMatchById(gameId, userId);
  if (!match) {
    notFound();
  }

  const summary = (match.summary ?? {}) as MatchHistorySummary & {
    history?: SavedHistoryEntry[];
    cards?: SavedCalloutsCard[];
    log?: SavedCalloutsLogEntry[];
    scores?: Record<string, number>;
    winnerIds?: string[];
    roundHistory?: ThirdWheelRoundSummary[];
  };
  const settings = (match.settings ?? {}) as { maxNos?: number };

  const myPlayer =
    match.players.find((p) => p.userId === userId) ?? match.players[0];
  const oppPlayer = match.players.find((p) => p.userId !== myPlayer?.userId);
  const outcome = myPlayer?.outcome ?? "DRAW";
  const isVictory = outcome === "WIN";
  const isDefeat = outcome === "LOSS";
  const isTie = outcome === "DRAW";
  const isCallouts = match.mode === "CALLOUTS";
  const isThirdWheel = match.mode === "THIRD_WHEEL";

  const durationStr = formatDuration(match.startedAt, match.endedAt);
  const playedDateStr = formatPlayedDate(match.endedAt ?? match.startedAt);

  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div
        className={cn(
          "w-full mx-auto px-3 sm:px-5 py-5 sm:py-6 flex flex-col gap-5 flex-1",
          isCallouts || isThirdWheel ? "max-w-[1400px]" : "max-w-[1600px]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/history"
            className="token-btn-surface inline-flex items-center gap-2 px-3.5 py-2 text-xs font-display font-bold text-vg-ink hover:brightness-105 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Match History</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs font-mono text-vg-ink-muted">
            <span className="px-2.5 py-1 rounded-md bg-vg-surface border border-vg-line font-display font-bold text-vg-ink-soft">
              {isCallouts
                ? "Callouts"
                : isThirdWheel
                  ? "Third Wheel"
                  : "Guess the Agent"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {durationStr}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {playedDateStr}
            </span>
          </div>
        </div>

        {isCallouts ? (
          <>
            <section
              className={cn(
                "board-tray p-6 sm:p-8 flex flex-col items-center text-center gap-2",
                isVictory
                  ? "border-vg-mint/45"
                  : isDefeat
                    ? "border-vg-accent/40"
                    : "border-vg-line",
              )}
            >
              <h1
                className={cn(
                  "font-display text-3xl sm:text-5xl font-black tracking-tight uppercase",
                  isVictory
                    ? "text-vg-mint"
                    : isDefeat
                      ? "text-vg-accent"
                      : "text-vg-ink",
                )}
              >
                {isVictory ? "Victory" : isDefeat ? "Defeat" : "Draw"}
              </h1>

              <p className="text-sm text-vg-ink-muted max-w-md">
                {`${summary.winnerTeam === "DEFENSE" ? "Defense" : "Attack"} won · ${formatReasonText(summary.reason)}${typeof summary.turnNumber === "number" ? ` · ${summary.turnNumber} turns` : ""}`}
              </p>
            </section>

            <CalloutsSummarySection
              match={match}
              summary={summary}
              currentUserId={userId}
              cards={Array.isArray(summary.cards) ? summary.cards : []}
              log={Array.isArray(summary.log) ? summary.log : []}
            />
          </>
        ) : isThirdWheel ? (
          <>
            <section
              className={cn(
                "board-tray p-6 sm:p-8 flex flex-col items-center text-center gap-2",
                isVictory
                  ? "border-vg-mint/45"
                  : isDefeat
                    ? "border-vg-accent/40"
                    : "border-vg-line",
              )}
            >
              <h1
                className={cn(
                  "font-display text-3xl sm:text-5xl font-black tracking-tight uppercase",
                  isVictory
                    ? "text-vg-mint"
                    : isDefeat
                      ? "text-vg-accent"
                      : "text-vg-ink",
                )}
              >
                {isVictory ? "Victory" : isDefeat ? "Defeat" : "Draw"}
              </h1>

              <p className="text-sm text-vg-ink-muted max-w-md">
                {`${summary.reason === "FORFEIT" ? "Match forfeited" : "Match completed"}${Array.isArray(summary.roundHistory) && summary.roundHistory.length > 0 ? ` · ${summary.roundHistory.length} ${summary.roundHistory.length === 1 ? "round" : "rounds"}` : ""}`}
              </p>
            </section>

            <ThirdWheelSummarySection
              match={match}
              scores={summary.scores ?? {}}
              winnerIds={
                Array.isArray(summary.winnerIds)
                  ? summary.winnerIds
                  : summary.winnerId
                    ? [summary.winnerId]
                    : []
              }
              roundHistory={
                Array.isArray(summary.roundHistory) ? summary.roundHistory : []
              }
              currentUserId={userId}
            />
          </>
        ) : (
          <GuessAgentReportSection
            myPlayer={myPlayer}
            oppPlayer={oppPlayer}
            userId={userId}
            isVictory={isVictory}
            isTie={isTie}
            isDefeat={isDefeat}
            durationStr={durationStr}
            turnNumber={
              typeof summary.turnNumber === "number"
                ? summary.turnNumber
                : undefined
            }
            maxNos={typeof settings.maxNos === "number" ? settings.maxNos : 5}
            history={Array.isArray(summary.history) ? summary.history : []}
          />
        )}
      </div>
    </div>
  );
}

type MatchRecord = NonNullable<Awaited<ReturnType<typeof getPlayerMatchById>>>;
type MatchPlayer = MatchRecord["players"][number];

function GuessAgentReportSection({
  myPlayer,
  oppPlayer,
  userId,
  isVictory,
  isTie,
  isDefeat,
  durationStr,
  turnNumber,
  maxNos,
  history,
}: {
  myPlayer?: MatchPlayer;
  oppPlayer?: MatchPlayer;
  userId: string;
  isVictory: boolean;
  isTie: boolean;
  isDefeat: boolean;
  durationStr: string;
  turnNumber?: number;
  maxNos: number;
  history: SavedHistoryEntry[];
}) {
  const myDetails = (myPlayer?.details ?? {}) as Record<string, unknown>;
  const oppDetails = (oppPlayer?.details ?? {}) as Record<string, unknown>;
  const myAgentObj = getAgentById(
    typeof myDetails.secretAgent === "string"
      ? myDetails.secretAgent
      : "cypher",
  );
  const oppAgentObj = getAgentById(
    typeof oppDetails.secretAgent === "string"
      ? oppDetails.secretAgent
      : "raze",
  );

  const userName = myPlayer?.name ?? "You";
  const oppName = oppPlayer?.name ?? "Rival";
  const userNosUsed =
    typeof myDetails.nosUsed === "number" ? myDetails.nosUsed : 0;
  const opponentNosUsed =
    typeof oppDetails.nosUsed === "number" ? oppDetails.nosUsed : 0;
  const guessesMade =
    typeof myDetails.guessesUsed === "number" ? myDetails.guessesUsed : 0;
  const totalQuestions = history.length;
  const roundsPlayed = Math.max(
    1,
    Math.ceil((turnNumber ?? Math.max(1, totalQuestions)) / 2),
  );
  const accuracy =
    guessesMade > 0 ? `${isVictory ? Math.round(100 / guessesMade) : 0}%` : "—";

  const timeline = buildGuessAgentTimeline(history, userId, isVictory, isTie);

  return (
    <div className="flex-1 flex flex-col xl:grid xl:grid-cols-[280px_1fr_320px] gap-5 w-full items-stretch">
      <div className="order-2 xl:order-1">
        <ResultProfileSidebar
          userName={userName}
          myAgentObj={myAgentObj}
          isVictory={isVictory}
          isTie={isTie}
          oppName={oppName}
          oppAgentObj={oppAgentObj}
          totalQuestions={totalQuestions}
          userNosUsed={userNosUsed}
          maxNos={maxNos}
          guessesMade={guessesMade}
          timeTaken={durationStr}
          roundsPlayed={roundsPlayed}
        />
      </div>

      <div className="order-1 xl:order-2">
        <ResultFaceOff
          isVictory={isVictory}
          isTie={isTie}
          isDefeat={isDefeat}
          userName={userName}
          oppName={oppName}
          myAgentObj={myAgentObj}
          oppAgentObj={oppAgentObj}
          roundsPlayed={roundsPlayed}
          totalQuestions={totalQuestions}
          userNosUsed={userNosUsed}
          opponentNosUsed={opponentNosUsed}
          guessesMade={guessesMade}
          accuracy={accuracy}
        />
      </div>

      <div className="order-3">
        <ResultTimelineSidebar
          timeline={timeline}
          userName={userName}
          oppName={oppName}
          emptyNote="Turn-by-turn timeline is recorded for newer matches."
        />
      </div>
    </div>
  );
}

function CalloutsSummarySection({
  match,
  summary,
  currentUserId,
  cards,
  log,
}: {
  match: MatchRecord;
  summary: MatchHistorySummary;
  currentUserId: string;
  cards: SavedCalloutsCard[];
  log: SavedCalloutsLogEntry[];
}) {
  const attackPlayers = match.players.filter(
    (p) => (p.details as Record<string, unknown>)?.team === "ATTACK",
  );
  const defensePlayers = match.players.filter(
    (p) => (p.details as Record<string, unknown>)?.team === "DEFENSE",
  );

  return (
    <section className="space-y-4">
      <div className="board-tray p-4 sm:p-5 flex flex-wrap items-center justify-around gap-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-black uppercase text-vg-accent flex items-center gap-1.5">
            {summary.winnerTeam === "ATTACK" && (
              <Trophy className="h-4 w-4 text-[#E5A93C]" />
            )}
            Attack
          </span>
          {typeof summary.attackRemaining === "number" && (
            <span className="font-mono text-lg font-bold px-2.5 py-1 rounded-md bg-vg-accent/12 border border-vg-accent/35 text-vg-accent tabular-nums">
              {summary.attackRemaining} left
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-vg-ink-muted">
          {summary.reason === "SPIKE" && (
            <Skull className="h-4 w-4 text-vg-accent" />
          )}
          <span>{formatReasonText(summary.reason)}</span>
        </div>

        <div className="flex items-center gap-3">
          {typeof summary.defenseRemaining === "number" && (
            <span className="font-mono text-lg font-bold px-2.5 py-1 rounded-md bg-vg-defense-bg border border-vg-defense/35 text-vg-defense tabular-nums">
              {summary.defenseRemaining} left
            </span>
          )}
          <span className="font-display text-lg font-black uppercase text-vg-defense flex items-center gap-1.5">
            Defense
            {summary.winnerTeam === "DEFENSE" && (
              <Trophy className="h-4 w-4 text-[#E5A93C]" />
            )}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TeamRosterTray
          title="Attack"
          isWinner={summary.winnerTeam === "ATTACK"}
          isStarting={summary.startingTeam === "ATTACK"}
          players={attackPlayers}
          currentUserId={currentUserId}
          accent="attack"
        />
        <TeamRosterTray
          title="Defense"
          isWinner={summary.winnerTeam === "DEFENSE"}
          isStarting={summary.startingTeam === "DEFENSE"}
          players={defensePlayers}
          currentUserId={currentUserId}
          accent="defense"
        />
      </div>

      {(cards.length > 0 || log.length > 0) && (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4 items-start">
          {cards.length > 0 && (
            <div className="board-tray p-3 sm:p-4 overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink-muted">
                  Final Keycard
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-vg-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#D6363F]" />
                    Attack
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4ED8]" />
                    Defense
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#C7BEA9] dark:bg-[#494D56]" />
                    Neutral
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Skull className="h-3 w-3 text-[#E8454E]" />
                    Spike
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2 min-w-[440px]">
                {cards.map((card) => {
                  const style =
                    card.color === "ATTACK"
                      ? "bg-[#D6363F] border-[#8F2229] text-[#FAF7F0]"
                      : card.color === "DEFENSE"
                        ? "bg-[#1D4ED8] border-[#1E3A8A] text-[#FAF7F0]"
                        : card.color === "SPIKE"
                          ? "bg-[#111316] border-[#E8454E] text-[#FAF7F0]"
                          : "bg-[#C7BEA9] dark:bg-[#494D56] border-[#998F7B] dark:border-[#343942] text-[#1D1E20] dark:text-[#E5E0D5]";

                  return (
                    <div
                      key={card.index}
                      className={cn(
                        "rounded-lg border px-2 py-3 flex flex-col items-center justify-center text-center gap-1",
                        style,
                        card.revealed ? "opacity-100" : "opacity-55",
                      )}
                    >
                      {card.color === "SPIKE" && (
                        <Skull className="h-3.5 w-3.5 text-[#E8454E] shrink-0" />
                      )}
                      <span className="font-display text-xs sm:text-sm font-black leading-tight break-words w-full">
                        {card.word}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider opacity-85">
                        {card.revealed ? "Flipped" : "Hidden"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {log.length > 0 && (
            <div className="board-tray overflow-hidden flex flex-col max-h-[520px]">
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-vg-line bg-vg-surface-alt/60 shrink-0">
                <span className="font-display text-xs font-black uppercase tracking-wide text-vg-ink">
                  Match Log
                </span>
                <span className="font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
                  {log.length}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-vg-surface">
                {log.map((entry) => {
                  const isAttack = entry.team === "ATTACK";
                  if (entry.type === "CLUE") {
                    return (
                      <div
                        key={entry.id}
                        className={cn(
                          "rounded-lg px-3 py-2 border flex items-center justify-between gap-2",
                          isAttack
                            ? "bg-vg-accent/10 border-vg-accent/30"
                            : "bg-[#3B82F6]/10 border-[#3B82F6]/30",
                        )}
                      >
                        <div className="min-w-0">
                          <span
                            className={cn(
                              "block text-[10px] font-display font-extrabold uppercase tracking-wide leading-none",
                              isAttack ? "text-vg-accent" : "text-vg-defense",
                            )}
                          >
                            {isAttack ? "Attack" : "Defense"} IGL
                          </span>
                          <span className="block mt-1 font-display text-sm font-black uppercase text-vg-ink truncate">
                            {entry.clueWord}
                          </span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20] font-mono text-xs font-bold tabular-nums shrink-0">
                          {entry.clueCount === 0 ? "∞" : entry.clueCount}
                        </span>
                      </div>
                    );
                  }

                  if (entry.type === "REVEAL") {
                    const chip =
                      entry.cardColor === "ATTACK"
                        ? "bg-vg-accent text-[#FAF7F0]"
                        : entry.cardColor === "DEFENSE"
                          ? "bg-[#1D4ED8] text-[#FAF7F0]"
                          : entry.cardColor === "SPIKE"
                            ? "bg-[#111316] text-[#E8454E] border border-[#E8454E]/80"
                            : "bg-vg-surface-alt text-vg-ink-soft border border-vg-line";
                    return (
                      <div
                        key={entry.id}
                        className="rounded-lg px-2.5 py-1.5 bg-vg-canvas/60 border border-vg-line/70 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-vg-ink-soft truncate min-w-0">
                          <strong className="text-vg-ink font-semibold">
                            {entry.actorName ?? "Player"}
                          </strong>{" "}
                          flipped{" "}
                          <strong className="text-vg-ink font-bold">
                            {entry.cardWord}
                          </strong>
                        </span>
                        <span
                          className={cn(
                            "px-1.5 py-0.5 rounded text-[10px] font-display font-black uppercase shrink-0",
                            chip,
                          )}
                        >
                          {entry.cardColor === "ATTACK"
                            ? "ATK"
                            : entry.cardColor === "DEFENSE"
                              ? "DEF"
                              : entry.cardColor === "SPIKE"
                                ? "SPIKE"
                                : "NEUTRAL"}
                        </span>
                      </div>
                    );
                  }

                  if (entry.type === "TURN_END") {
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-2 py-1 text-[11px] font-medium text-vg-ink-muted"
                      >
                        <span className="h-px flex-1 bg-vg-line/70" />
                        <span className="whitespace-nowrap">
                          {entry.actorName === "Timer"
                            ? "Time up · turn passed"
                            : `${entry.actorName ?? (isAttack ? "Attack" : "Defense")} ended turn`}
                        </span>
                        <span className="h-px flex-1 bg-vg-line/70" />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={entry.id}
                      className="rounded-lg px-3 py-2 bg-[#147555]/15 border border-[#147555]/40 text-vg-mint text-xs font-display font-black uppercase tracking-wide flex items-center gap-1.5"
                    >
                      <Trophy className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isAttack ? "Attack" : "Defense"} wins the match!
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function TeamRosterTray({
  title,
  isWinner,
  isStarting,
  players,
  currentUserId,
  accent,
}: {
  title: string;
  isWinner: boolean;
  isStarting: boolean;
  players: MatchPlayer[];
  currentUserId: string;
  accent: "attack" | "defense";
}) {
  return (
    <div className="board-tray p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {accent === "attack" ? (
            <Swords className="h-4 w-4 text-vg-accent" />
          ) : (
            <Shield className="h-4 w-4 text-vg-defense" />
          )}
          <h2
            className={cn(
              "font-display text-base font-black uppercase tracking-tight",
              accent === "attack" ? "text-vg-accent" : "text-vg-defense",
            )}
          >
            {title}
          </h2>
          {isStarting && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-vg-well border border-vg-line text-vg-ink-muted">
              Went first
            </span>
          )}
        </div>
        {isWinner && (
          <span className="text-[11px] font-display font-bold uppercase px-2 py-0.5 rounded-md bg-vg-mint-bg text-vg-mint border border-vg-mint/35">
            Winner
          </span>
        )}
      </div>

      <div className="space-y-2">
        {players.length === 0 ? (
          <p className="text-xs text-vg-ink-muted font-mono">
            No players recorded
          </p>
        ) : (
          players.map((player) => {
            const details = (player.details ?? {}) as Record<string, unknown>;
            const isIgl = details.role === "IGL";
            const isMe = player.userId === currentUserId;
            return (
              <div
                key={player.userId}
                className="tile-well px-3 py-2.5 border border-vg-line flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display text-sm font-bold text-vg-ink truncate">
                    {player.name}
                  </span>
                  {isMe && (
                    <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase shrink-0">
                      You
                    </span>
                  )}
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-display font-bold uppercase shrink-0",
                    isIgl
                      ? "bg-[#E5A93C] text-[#1D1E20]"
                      : "bg-vg-surface border border-vg-line text-vg-ink-muted",
                  )}
                >
                  {isIgl && <Crown className="h-3 w-3" />}
                  {isIgl ? "IGL" : "Operative"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function ThirdWheelSummarySection({
  match,
  scores,
  winnerIds,
  roundHistory,
  currentUserId,
}: {
  match: MatchRecord;
  scores: Record<string, number>;
  winnerIds: string[];
  roundHistory: ThirdWheelRoundSummary[];
  currentUserId: string;
}) {
  const playerMap = new Map(match.players.map((p) => [p.userId, p]));

  const rankedPlayers = [...match.players]
    .map((player) => {
      const details = (player.details ?? {}) as Record<string, unknown>;
      const score =
        typeof scores[player.userId] === "number"
          ? scores[player.userId]!
          : typeof details.score === "number"
            ? details.score
            : typeof player.score === "number"
              ? player.score
              : 0;
      const isWinner =
        winnerIds.includes(player.userId) || player.outcome === "WIN";
      return { player, score, isWinner };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <section className="space-y-4">
      <div className="board-tray p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-vg-brass" />
            <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink-muted">
              Final Standings
            </h2>
          </div>
          <span className="font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
            {rankedPlayers.length} players
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {rankedPlayers.map(({ player, score, isWinner }, idx) => {
            const isMe = player.userId === currentUserId;
            const outcome = player.outcome ?? "DRAW";
            return (
              <div
                key={player.userId}
                className={cn(
                  "tile-well p-3.5 border flex items-center justify-between gap-3",
                  isWinner
                    ? "border-vg-brass/55 bg-vg-brass/8"
                    : "border-vg-line",
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "h-7 w-7 rounded-lg font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums",
                      isWinner
                        ? "bg-[#E5A93C] text-[#1D1E20]"
                        : "bg-vg-surface border border-vg-line text-vg-ink-muted",
                    )}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-display text-sm font-black text-vg-ink truncate">
                        {player.name}
                      </span>
                      {isMe && (
                        <span className="px-1.5 py-0.5 rounded-sm bg-vg-mint-bg border border-vg-mint/35 text-vg-mint text-[9px] font-display font-black uppercase shrink-0">
                          You
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {isWinner && (
                        <Crown className="h-3 w-3 text-vg-brass shrink-0" />
                      )}
                      <span
                        className={cn(
                          "text-[10px] font-display font-bold uppercase tracking-wide",
                          outcome === "WIN"
                            ? "text-vg-mint"
                            : outcome === "LOSS"
                              ? "text-vg-accent"
                              : "text-vg-ink-muted",
                        )}
                      >
                        {outcome === "WIN"
                          ? "Winner"
                          : outcome === "LOSS"
                            ? "Defeat"
                            : "Draw"}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="font-mono text-xl font-black text-vg-ink tabular-nums shrink-0">
                  {score}
                  <span className="text-[10px] font-bold text-vg-ink-muted ml-0.5">
                    pt
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {roundHistory.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink-muted px-0.5">
            Round Breakdown
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {roundHistory.map((round) => {
              const twPlayer = playerMap.get(round.thirdWheelId);
              const secretAgentObj = getAgentById(round.secretAgent);
              const guesserEntries = Object.entries(round.guesserResults ?? {});

              return (
                <article
                  key={round.roundNumber}
                  className="board-tray p-4 sm:p-5 flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-vg-line">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] font-mono text-[11px] font-black tabular-nums shrink-0">
                        <Disc3 className="h-3 w-3 shrink-0" />
                        Round {round.roundNumber}
                      </span>
                      <span className="text-xs font-body text-vg-ink-muted truncate">
                        Third Wheel:{" "}
                        <strong className="text-vg-ink font-display font-bold">
                          {twPlayer?.name ?? "Player"}
                        </strong>
                      </span>
                    </div>
                    <span className="font-mono text-xs font-black text-vg-brass tabular-nums shrink-0">
                      +{round.thirdWheelPointsEarned} pt
                    </span>
                  </div>

                  <div className="tile-well p-2.5 border border-vg-line flex items-center gap-3">
                    <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-vg-line bg-[#1D1E20] shrink-0">
                      <AgentPortrait
                        src={
                          secretAgentObj.iconPath ||
                          `/agents/icon/${secretAgentObj.id}.webp`
                        }
                        alt={secretAgentObj.name}
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                        Secret Agent
                      </span>
                      <span className="block font-display text-base font-black text-vg-ink truncate">
                        {secretAgentObj.name}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-[10px] font-display font-extrabold uppercase tracking-wider text-vg-ink-muted">
                      Clues ({round.clues.length})
                    </span>
                    {round.clues.length === 0 ? (
                      <p className="text-xs text-vg-ink-muted">
                        No clues given this round.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {round.clues.map((clue) => {
                          const chipClass =
                            clue.answer === "YES"
                              ? "bg-vg-mint-bg text-vg-mint border-vg-mint/35"
                              : clue.answer === "NO"
                                ? "bg-vg-accent/15 text-vg-accent border-vg-accent/35"
                                : "bg-vg-brass/15 text-vg-brass border-vg-brass/35";
                          return (
                            <div
                              key={clue.id}
                              className="rounded-lg px-2.5 py-1.5 bg-vg-canvas/70 border border-vg-line flex items-center justify-between gap-2 text-xs"
                            >
                              <span className="text-vg-ink font-medium min-w-0 break-words">
                                {clue.text}
                              </span>
                              <span
                                className={cn(
                                  "px-1.5 py-0.5 rounded border text-[9px] font-display font-black uppercase shrink-0",
                                  chipClass,
                                )}
                              >
                                {clue.answer}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {guesserEntries.length > 0 && (
                    <div className="space-y-2">
                      <span className="block text-[10px] font-display font-extrabold uppercase tracking-wider text-vg-ink-muted">
                        Guessers
                      </span>
                      <div className="space-y-1.5">
                        {guesserEntries.map(([guesserId, res]) => {
                          const gPlayer = playerMap.get(guesserId);
                          const isMe = guesserId === currentUserId;
                          const guessedNames = (res.guesses ?? [])
                            .map((g) =>
                              g.agentId ? getAgentById(g.agentId).name : "Pass",
                            )
                            .join(", ");

                          return (
                            <div
                              key={guesserId}
                              className="tile-well px-3 py-2 border border-vg-line flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display font-bold text-vg-ink truncate">
                                    {gPlayer?.name ?? "Guesser"}
                                  </span>
                                  {isMe && (
                                    <span className="px-1 py-0.5 rounded-sm bg-vg-mint-bg text-vg-mint border border-vg-mint/35 text-[9px] font-display font-black uppercase shrink-0">
                                      You
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-vg-ink-muted truncate">
                                  {guessedNames || "No guess made"}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-display font-black uppercase",
                                    res.solved
                                      ? "bg-vg-mint-bg text-vg-mint border-vg-mint/35"
                                      : "bg-vg-accent/12 text-vg-accent border-vg-accent/35",
                                  )}
                                >
                                  {res.solved && (
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  )}
                                  {res.solved ? "Solved" : "Missed"}
                                </span>
                                <span className="font-mono text-xs font-black text-vg-ink tabular-nums min-w-[38px] text-right">
                                  +{res.pointsEarned} pt
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
