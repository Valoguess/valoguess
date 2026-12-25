import Link from "next/link";
import { headers as getHeaders } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Crown,
  Shield,
  Skull,
  Swords,
  Trophy,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { getPlayerMatchById } from "@/services/game";
import { getAgentById } from "@/consts";
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";
import type { MatchHistorySummary } from "../_components/MatchHistoryCard";

interface MatchSummaryPageProps {
  params: Promise<{ gameId: string }>;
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

  const summary = (match.summary ?? {}) as MatchHistorySummary;
  const myPlayer =
    match.players.find((p) => p.userId === userId) ?? match.players[0];
  const oppPlayer = match.players.find((p) => p.userId !== myPlayer?.userId);
  const outcome = myPlayer?.outcome ?? "DRAW";
  const isVictory = outcome === "WIN";
  const isDefeat = outcome === "LOSS";
  const isCallouts = match.mode === "CALLOUTS";

  const durationStr = formatDuration(match.startedAt, match.endedAt);
  const playedDateStr = formatPlayedDate(match.endedAt ?? match.startedAt);

  const playAgainHref = isCallouts
    ? "/lobby?mode=callouts"
    : "/lobby?mode=guess-agent";

  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div className="max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/history"
            className="token-btn-surface inline-flex items-center gap-2 px-3.5 py-2 text-xs font-display font-bold text-vg-ink hover:brightness-105 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Match History</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-vg-ink-muted">
            <span className="px-2.5 py-1 rounded-md bg-vg-surface border border-vg-line font-display font-bold text-vg-ink-soft">
              {isCallouts ? "Callouts" : "Guess the Agent"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {durationStr}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {playedDateStr}
            </span>
          </div>
        </div>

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
            {isCallouts
              ? `${summary.winnerTeam === "DEFENSE" ? "Defense" : "Attack"} won · ${formatReasonText(summary.reason)}${typeof summary.turnNumber === "number" ? ` · ${summary.turnNumber} turns` : ""}`
              : isVictory
                ? `You out-deduced ${oppPlayer?.name ?? "your rival"}.`
                : isDefeat
                  ? `${oppPlayer?.name ?? "Your rival"} guessed your secret agent first.`
                  : "This duel ended in a draw."}
          </p>
        </section>

        {isCallouts ? (
          <CalloutsSummarySection
            match={match}
            summary={summary}
            currentUserId={userId}
          />
        ) : (
          <GuessAgentSummarySection
            myPlayer={myPlayer}
            oppPlayer={oppPlayer}
          />
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/history"
            className="token-btn-surface px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider hover:brightness-105 transition"
          >
            Back to History
          </Link>
          <Link
            href={playAgainHref}
            className="token-btn-red px-6 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider hover:brightness-105 transition inline-flex items-center gap-2"
          >
            <Swords className="h-4 w-4" />
            <span>Play Again</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

type MatchRecord = NonNullable<Awaited<ReturnType<typeof getPlayerMatchById>>>;
type MatchPlayer = MatchRecord["players"][number];

function GuessAgentSummarySection({
  myPlayer,
  oppPlayer,
}: {
  myPlayer?: MatchPlayer;
  oppPlayer?: MatchPlayer;
}) {
  const myDetails = (myPlayer?.details ?? {}) as Record<string, unknown>;
  const oppDetails = (oppPlayer?.details ?? {}) as Record<string, unknown>;
  const myAgent = getAgentById(
    typeof myDetails.secretAgent === "string"
      ? myDetails.secretAgent
      : undefined,
  );
  const oppAgent = getAgentById(
    typeof oppDetails.secretAgent === "string"
      ? oppDetails.secretAgent
      : undefined,
  );

  return (
    <section className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-4 sm:gap-5">
      <div className="card-standee p-3 flex flex-col gap-3 ring-2 ring-vg-accent ring-offset-2 ring-offset-vg-canvas">
        <div className="relative aspect-[4/3] w-full rounded-[10px] overflow-hidden bg-[#1D1E20]">
          <AgentPortrait
            src={myAgent.iconPath}
            alt={myAgent.name}
            sizes="(max-width: 640px) 100vw, 340px"
            className="object-cover object-top"
            priority
          />
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-md bg-vg-accent text-[#FAF7F0] text-[11px] font-display font-black uppercase tracking-wider">
              You
            </span>
            {myPlayer?.outcome === "WIN" && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[11px] font-display font-black uppercase tracking-wide">
                <Crown className="h-3 w-3" />
                Winner
              </span>
            )}
          </div>
        </div>

        <div className="px-1 text-vg-card-ink">
          <span className="text-[11px] font-semibold text-vg-card-muted">
            {myPlayer?.name ?? "You"}
          </span>
          <h2 className="font-display text-xl font-black tracking-tight truncate">
            {myAgent.name}{" "}
            <span className="text-xs font-medium text-vg-card-muted">
              {myAgent.role}
            </span>
          </h2>
        </div>

        <div className="rounded-lg bg-vg-canvas/80 border border-vg-line p-3 space-y-2 text-xs">
          <StatLine
            label="Final guess"
            value={
              typeof myDetails.guess === "string" && myDetails.guess
                ? myDetails.guess
                : "None"
            }
          />
          <StatLine
            label='"No" cards used'
            value={String(
              typeof myDetails.nosUsed === "number" ? myDetails.nosUsed : 0,
            )}
            mono
          />
          <StatLine
            label="Guesses used"
            value={String(
              typeof myDetails.guessesUsed === "number"
                ? myDetails.guessesUsed
                : 0,
            )}
            mono
          />
        </div>
      </div>

      <div className="flex items-center justify-center">
        <span className="h-10 w-10 rounded-full border-2 border-vg-line-strong bg-vg-surface flex items-center justify-center font-display text-xs font-black text-vg-ink-soft">
          vs
        </span>
      </div>

      <div className="card-standee p-3 flex flex-col gap-3">
        <div className="relative aspect-[4/3] w-full rounded-[10px] overflow-hidden bg-[#1D1E20]">
          <AgentPortrait
            src={oppAgent.iconPath}
            alt={oppAgent.name}
            sizes="(max-width: 640px) 100vw, 340px"
            className="object-cover object-top"
            priority
          />
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-md bg-[#147555] text-[#FAF7F0] text-[11px] font-display font-black uppercase tracking-wider">
              Rival
            </span>
            {oppPlayer?.outcome === "WIN" && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[11px] font-display font-black uppercase tracking-wide">
                <Crown className="h-3 w-3" />
                Winner
              </span>
            )}
          </div>
        </div>

        <div className="px-1 text-vg-card-ink">
          <span className="text-[11px] font-semibold text-vg-card-muted">
            {oppPlayer?.name ?? "Rival"}
          </span>
          <h2 className="font-display text-xl font-black tracking-tight truncate">
            {oppAgent.name}{" "}
            <span className="text-xs font-medium text-vg-card-muted">
              {oppAgent.role}
            </span>
          </h2>
        </div>

        <div className="rounded-lg bg-vg-canvas/80 border border-vg-line p-3 space-y-2 text-xs">
          <StatLine
            label="Final guess"
            value={
              typeof oppDetails.guess === "string" && oppDetails.guess
                ? oppDetails.guess
                : "None"
            }
          />
          <StatLine
            label='"No" cards used'
            value={String(
              typeof oppDetails.nosUsed === "number" ? oppDetails.nosUsed : 0,
            )}
            mono
          />
          <StatLine
            label="Guesses used"
            value={String(
              typeof oppDetails.guessesUsed === "number"
                ? oppDetails.guessesUsed
                : 0,
            )}
            mono
          />
        </div>
      </div>
    </section>
  );
}

function CalloutsSummarySection({
  match,
  summary,
  currentUserId,
}: {
  match: MatchRecord;
  summary: MatchHistorySummary;
  currentUserId: string;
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

function StatLine({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-vg-ink-muted">{label}</span>
      <span
        className={cn(
          "font-bold text-vg-ink truncate",
          mono ? "font-mono tabular-nums" : "font-display",
        )}
      >
        {value}
      </span>
    </div>
  );
}
