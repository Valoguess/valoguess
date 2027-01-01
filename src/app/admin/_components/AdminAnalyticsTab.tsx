"use client";

import { useState } from "react";
import {
  Activity,
  Camera,
  Clock,
  Gamepad2,
  LayoutGrid,
  Repeat,
  Swords,
  UserCheck,
  Users,
} from "lucide-react";
import type { AdminAnalyticsData, AdminSoloModeTotals } from "@/actions/admin";
import { formatCompactPlaytime, formatPlaytime } from "@/lib/stats/userStats";
import { cn } from "@/lib/utils";

interface AdminAnalyticsTabProps {
  data: AdminAnalyticsData | null;
  error: string | null;
  onRetry: () => void;
}

type ModeWindow = "all" | "7d";
type ModeGroup = "party" | "solo";

const EMPTY_SOLO_TOTALS: AdminSoloModeTotals = {
  mapCallouts: 0,
  abilityBlitz: 0,
  killOrTag: 0,
  imposterEndless: 0,
  dailyCasefile: 0,
  dailyImposter: 0,
};

function formatDayLabel(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDay;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatAxisDay(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDay;
  const weekday = date.toLocaleDateString(undefined, {
    weekday: "short",
    timeZone: "UTC",
  });
  const day = date.toLocaleDateString(undefined, {
    day: "numeric",
    timeZone: "UTC",
  });
  return `${weekday} ${day}`;
}

function formatRangeLabel(daily: AdminAnalyticsData["daily"]): string {
  if (daily.length === 0) return "Last 7 days · UTC";
  const first = new Date(`${daily[0].day}T00:00:00Z`);
  const last = new Date(`${daily[daily.length - 1].day}T00:00:00Z`);
  if (Number.isNaN(first.getTime()) || Number.isNaN(last.getTime())) {
    return "Last 7 days · UTC";
  }
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  return `${fmt(first)} – ${fmt(last)} · UTC`;
}

function formatSnapshotDate(daily: AdminAnalyticsData["daily"]): string {
  const lastDay = daily.length > 0 ? daily[daily.length - 1].day : null;
  const date = lastDay ? new Date(`${lastDay}T00:00:00Z`) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function AdminAnalyticsTab({
  data,
  error,
  onRetry,
}: AdminAnalyticsTabProps) {
  const [screenshotMode, setScreenshotMode] = useState(false);
  const [modeWindow, setModeWindow] = useState<ModeWindow>("all");
  const [modeGroup, setModeGroup] = useState<ModeGroup>("party");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const summary = data?.summary;
  const daily = data?.daily ?? [];

  const allTimePartyTotals = summary?.modeTotals ?? {
    guessAgent: 0,
    thirdWheel: 0,
    callouts: 0,
  };
  const weekPartyTotals = daily.reduce(
    (acc, row) => ({
      guessAgent: acc.guessAgent + row.guessAgent,
      thirdWheel: acc.thirdWheel + row.thirdWheel,
      callouts: acc.callouts + row.callouts,
    }),
    { guessAgent: 0, thirdWheel: 0, callouts: 0 },
  );

  const allTimeSoloTotals = summary?.soloModeTotals ?? EMPTY_SOLO_TOTALS;
  const weekSoloTotals = daily.reduce<AdminSoloModeTotals>(
    (acc, row) => ({
      mapCallouts: acc.mapCallouts + row.soloModes.mapCallouts,
      abilityBlitz: acc.abilityBlitz + row.soloModes.abilityBlitz,
      killOrTag: acc.killOrTag + row.soloModes.killOrTag,
      imposterEndless: acc.imposterEndless + row.soloModes.imposterEndless,
      dailyCasefile: acc.dailyCasefile + row.soloModes.dailyCasefile,
      dailyImposter: acc.dailyImposter + row.soloModes.dailyImposter,
    }),
    { ...EMPTY_SOLO_TOTALS },
  );

  const activePartyTotals =
    modeWindow === "all" ? allTimePartyTotals : weekPartyTotals;
  const activeSoloTotals =
    modeWindow === "all" ? allTimeSoloTotals : weekSoloTotals;

  const partyModeRows = [
    {
      label: "Guess the Agent",
      count: activePartyTotals.guessAgent,
      allTimeCount: allTimePartyTotals.guessAgent,
      barClass: "bg-vg-mint",
      dotClass: "bg-vg-mint",
      textClass: "text-vg-mint",
    },
    {
      label: "Third Wheel",
      count: activePartyTotals.thirdWheel,
      allTimeCount: allTimePartyTotals.thirdWheel,
      barClass: "bg-vg-brass",
      dotClass: "bg-vg-brass",
      textClass: "text-vg-brass",
    },
    {
      label: "Callouts",
      count: activePartyTotals.callouts,
      allTimeCount: allTimePartyTotals.callouts,
      barClass: "bg-vg-defense",
      dotClass: "bg-vg-defense",
      textClass: "text-vg-defense",
    },
  ];

  const soloModeRows = [
    {
      label: "Map Callouts",
      count: activeSoloTotals.mapCallouts,
      barClass: "bg-vg-mint",
      dotClass: "bg-vg-mint",
      textClass: "text-vg-mint",
    },
    {
      label: "Ability Blitz",
      count: activeSoloTotals.abilityBlitz,
      barClass: "bg-vg-brass",
      dotClass: "bg-vg-brass",
      textClass: "text-vg-brass",
    },
    {
      label: "Kill or Tag?",
      count: activeSoloTotals.killOrTag,
      barClass: "bg-vg-accent",
      dotClass: "bg-vg-accent",
      textClass: "text-vg-accent",
    },
    {
      label: "Imposter Endless",
      count: activeSoloTotals.imposterEndless,
      barClass: "bg-vg-defense",
      dotClass: "bg-vg-defense",
      textClass: "text-vg-defense",
    },
    {
      label: "Daily Casefile",
      count: activeSoloTotals.dailyCasefile,
      barClass: "bg-vg-ink-soft",
      dotClass: "bg-vg-ink-soft",
      textClass: "text-vg-ink",
    },
    {
      label: "Daily Imposter",
      count: activeSoloTotals.dailyImposter,
      barClass: "bg-vg-ink-muted",
      dotClass: "bg-vg-ink-muted",
      textClass: "text-vg-ink-soft",
    },
  ];

  const activeModeRows = modeGroup === "party" ? partyModeRows : soloModeRows;
  const activeModeSum = activeModeRows.reduce((sum, row) => sum + row.count, 0);

  const totalGamesAllTime = summary?.totalGames ?? 0;
  const screenshotTiles = [
    {
      label: "Guess the Agent",
      count: allTimePartyTotals.guessAgent,
      dotClass: "bg-vg-mint",
    },
    {
      label: "Third Wheel",
      count: allTimePartyTotals.thirdWheel,
      dotClass: "bg-vg-brass",
    },
    {
      label: "Callouts",
      count: allTimePartyTotals.callouts,
      dotClass: "bg-vg-defense",
    },
    {
      label: "Solo Modes",
      count: summary?.totalSoloGames ?? 0,
      dotClass: "bg-vg-accent",
    },
  ];

  const playersMeta = summary
    ? summary.signups7d > 0
      ? {
          text: `+${summary.signups7d.toLocaleString()} this week`,
          className: "text-vg-mint",
        }
      : {
          text: `${summary.signedUpConversionPct}% signed-up accounts`,
          className: "text-vg-ink-muted",
        }
    : { text: "—", className: "text-vg-ink-muted" };

  const gamesMeta = summary
    ? summary.games7d > 0
      ? {
          text: `+${summary.games7d.toLocaleString()} this week`,
          className: "text-vg-accent",
        }
      : {
          text: `${summary.totalMatches.toLocaleString()} party · ${summary.totalSoloGames.toLocaleString()} solo`,
          className: "text-vg-ink-muted",
        }
    : { text: "—", className: "text-vg-ink-muted" };

  const playtimeMeta = summary
    ? summary.playtime7dSec > 0
      ? {
          text: `+${formatCompactPlaytime(summary.playtime7dSec)} this week`,
          className: "text-vg-brass",
        }
      : {
          text: `Solo ${formatCompactPlaytime(summary.soloPlaytimeSec)} · Party ${formatCompactPlaytime(summary.partyPlaytimeSec)}`,
          className: "text-vg-ink-muted",
        }
    : { text: "—", className: "text-vg-ink-muted" };

  const maxYValue = Math.max(
    1,
    ...daily.map((d) => Math.max(d.totalGames, d.activePlayers)),
  );
  const hasChartData = daily.some(
    (d) => d.totalGames > 0 || d.activePlayers > 0,
  );
  const yCeiling = hasChartData ? Math.max(4, Math.ceil(maxYValue / 2) * 2) : 4;

  const svgWidth = 680;
  const svgHeight = 220;
  const padLeft = 36;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 38;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const plotBottom = padTop + plotH;

  const xFor = (idx: number) => {
    if (daily.length <= 1) return padLeft + plotW / 2;
    return padLeft + (plotW / (daily.length - 1)) * idx;
  };
  const yFor = (val: number) => plotBottom - (val / yCeiling) * plotH;

  const gamesPoints = daily
    .map((row, i) => `${xFor(i)},${yFor(row.totalGames)}`)
    .join(" ");
  const activePoints = daily
    .map((row, i) => `${xFor(i)},${yFor(row.activePlayers)}`)
    .join(" ");
  const areaPoints =
    daily.length > 0
      ? `${xFor(0)},${plotBottom} ${gamesPoints} ${xFor(daily.length - 1)},${plotBottom}`
      : "";

  const hoveredRow =
    hoveredIdx !== null && hoveredIdx >= 0 && hoveredIdx < daily.length
      ? daily[hoveredIdx]
      : null;

  return (
    <div className="space-y-5">
      {error && (
        <div className="board-tray border-vg-accent/50 p-4 text-sm text-vg-accent flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="token-btn-red px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-sm font-semibold text-vg-ink">Analytics</h2>
          <span className="font-mono text-xs text-vg-ink-muted">
            {formatRangeLabel(daily)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setScreenshotMode((prev) => !prev)}
          className={cn(
            "px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition cursor-pointer",
            screenshotMode
              ? "bg-vg-accent border-vg-accent text-[#FAF7F0]"
              : "bg-vg-surface border-vg-line text-vg-ink hover:border-vg-line-strong",
          )}
        >
          {screenshotMode ? (
            <>
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Analytics</span>
            </>
          ) : (
            <>
              <Camera className="h-3.5 w-3.5" />
              <span>Screenshot View</span>
            </>
          )}
        </button>
      </div>

      {screenshotMode ? (
        <div className="py-4 space-y-3">
          <section className="board-tray bg-vg-surface p-7 sm:p-9 mx-auto max-w-3xl">
            <div className="flex items-center justify-between gap-3 pb-6 border-b border-vg-line">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-vg-accent shrink-0" />
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink leading-none">
                  Valo<span className="text-vg-accent">Guess</span>
                </h2>
              </div>
              <span className="font-mono text-xs text-vg-ink-muted">
                valoguess.fun
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 py-7 border-b border-vg-line">
              <div className="flex flex-col gap-1.5 min-w-0">
                <span className="text-xs font-medium text-vg-ink-muted">
                  Players
                </span>
                <span className="font-display text-4xl sm:text-5xl font-black tracking-tight text-vg-ink tabular-nums leading-none">
                  {summary ? summary.totalUsers.toLocaleString() : "—"}
                </span>
                <span
                  className={cn(
                    "font-mono text-xs font-medium tabular-nums pt-1",
                    playersMeta.className,
                  )}
                >
                  {playersMeta.text}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 min-w-0 sm:px-7 sm:border-l sm:border-vg-line">
                <span className="text-xs font-medium text-vg-ink-muted">
                  Games Played
                </span>
                <span className="font-display text-4xl sm:text-5xl font-black tracking-tight text-vg-ink tabular-nums leading-none">
                  {summary ? summary.totalGames.toLocaleString() : "—"}
                </span>
                <span
                  className={cn(
                    "font-mono text-xs font-medium tabular-nums pt-1",
                    gamesMeta.className,
                  )}
                >
                  {gamesMeta.text}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 min-w-0 sm:pl-7 sm:border-l sm:border-vg-line">
                <span className="text-xs font-medium text-vg-ink-muted">
                  Total Playtime
                </span>
                <span className="font-display text-4xl sm:text-5xl font-black tracking-tight text-vg-ink tabular-nums leading-none">
                  {summary ? formatCompactPlaytime(summary.totalPlaytimeSec) : "—"}
                </span>
                <span
                  className={cn(
                    "font-mono text-xs font-medium tabular-nums pt-1",
                    playtimeMeta.className,
                  )}
                >
                  {playtimeMeta.text}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-6 border-b border-vg-line">
              {screenshotTiles.map((mode) => {
                const pct =
                  totalGamesAllTime > 0
                    ? Math.round((mode.count / totalGamesAllTime) * 100)
                    : 0;
                return (
                  <div
                    key={mode.label}
                    className="tile-well p-4 border border-vg-line flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium text-vg-ink-soft">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full shrink-0",
                          mode.dotClass,
                        )}
                      />
                      <span className="truncate">{mode.label}</span>
                    </div>
                    <span className="font-mono text-2xl font-bold text-vg-ink tabular-nums leading-none">
                      {summary ? mode.count.toLocaleString() : "—"}
                    </span>
                    <span className="font-mono text-[11px] text-vg-ink-muted tabular-nums">
                      {summary ? `${pct}% of games` : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] font-mono text-vg-ink-muted tabular-nums">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  {summary ? `${summary.wau7d.toLocaleString()} active (7d)` : "—"}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {summary
                    ? `${summary.returningPlayers.toLocaleString()} returning`
                    : "—"}
                </span>
              </div>
              <span>{formatSnapshotDate(daily)}</span>
            </div>
          </section>

          <p className="text-center text-xs text-vg-ink-muted">
            Crop the card above to share on X
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KpiCard
              icon={<Users className="h-4 w-4 text-vg-mint" />}
              label="Total Players"
              value={summary ? summary.totalUsers.toLocaleString() : "—"}
              sub={
                summary && summary.signups7d > 0
                  ? `+${summary.signups7d.toLocaleString()} 7d`
                  : undefined
              }
              subClass="text-vg-mint"
            />
            <KpiCard
              icon={<Gamepad2 className="h-4 w-4 text-vg-accent" />}
              label="Games Played"
              value={summary ? summary.totalGames.toLocaleString() : "—"}
              sub={
                summary && summary.games7d > 0
                  ? `+${summary.games7d.toLocaleString()} 7d`
                  : undefined
              }
              subClass="text-vg-accent"
            />
            <KpiCard
              icon={<Clock className="h-4 w-4 text-vg-brass" />}
              label="Total Playtime"
              value={
                summary ? formatCompactPlaytime(summary.totalPlaytimeSec) : "—"
              }
              sub={
                summary && summary.playtime7dSec > 0
                  ? `+${formatCompactPlaytime(summary.playtime7dSec)} 7d`
                  : undefined
              }
              subClass="text-vg-brass"
            />
            <KpiCard
              icon={<Swords className="h-4 w-4 text-vg-defense" />}
              label="Party / Solo"
              value={
                summary
                  ? `${summary.totalMatches.toLocaleString()} / ${summary.totalSoloGames.toLocaleString()}`
                  : "—"
              }
              sub={
                summary
                  ? `Solo ${formatCompactPlaytime(summary.soloPlaytimeSec)}`
                  : undefined
              }
              subClass="text-vg-ink-muted"
            />
            <KpiCard
              icon={<Activity className="h-4 w-4 text-vg-mint" />}
              label="Active (24h)"
              value={summary ? summary.dau24h.toLocaleString() : "—"}
            />
            <KpiCard
              icon={<Users className="h-4 w-4 text-vg-defense" />}
              label="Active (7d)"
              value={summary ? summary.wau7d.toLocaleString() : "—"}
            />
            <KpiCard
              icon={<Repeat className="h-4 w-4 text-vg-brass" />}
              label="Returning (2+d)"
              value={summary ? summary.returningPlayers.toLocaleString() : "—"}
              sub={
                summary
                  ? `of ${summary.totalActivePlayers.toLocaleString()}`
                  : undefined
              }
              subClass="text-vg-ink-muted"
            />
            <KpiCard
              icon={<UserCheck className="h-4 w-4 text-vg-ink-soft" />}
              label="Account Conv."
              value={summary ? `${summary.signedUpConversionPct}%` : "—"}
              sub={
                summary
                  ? `${summary.avgGamesPerActivePlayer7d} avg/7d`
                  : undefined
              }
              subClass="text-vg-ink-muted"
            />
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 board-tray p-5 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-vg-ink">
                  7-Day Activity (UTC)
                </h3>
                <div className="flex items-center gap-4 text-[11px] font-medium text-vg-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-vg-accent" />
                    Games
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-vg-defense" />
                    Active Players
                  </span>
                </div>
              </div>

              <div className="min-h-[20px] font-mono text-[11px] text-vg-ink-muted tabular-nums">
                {hoveredRow ? (
                  <span>
                    <strong className="text-vg-ink font-semibold">
                      {formatDayLabel(hoveredRow.day)}
                    </strong>{" "}
                    · {hoveredRow.totalGames} games ({hoveredRow.matches} party
                    · {hoveredRow.soloGames} solo) ·{" "}
                    {formatPlaytime(hoveredRow.playtimeSec)} ·{" "}
                    {hoveredRow.activePlayers} active · {hoveredRow.signups}{" "}
                    signups
                  </span>
                ) : (
                  <span>Hover a day to inspect games, playtime, and active players</span>
                )}
              </div>

              {daily.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-xs font-mono text-vg-ink-muted">
                  No activity data yet
                </div>
              ) : (
                <div className="w-full">
                  <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full h-auto block"
                    role="img"
                    aria-label="7-day line graph showing games played and active players"
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <line
                      x1={padLeft}
                      y1={padTop}
                      x2={svgWidth - padRight}
                      y2={padTop}
                      stroke="var(--vg-line)"
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 10}
                      y={padTop + 4}
                      textAnchor="end"
                      fill="var(--vg-ink-muted)"
                      fontSize={11}
                      fontFamily="var(--font-mono)"
                    >
                      {yCeiling}
                    </text>

                    <line
                      x1={padLeft}
                      y1={padTop + plotH / 2}
                      x2={svgWidth - padRight}
                      y2={padTop + plotH / 2}
                      stroke="var(--vg-line)"
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 10}
                      y={padTop + plotH / 2 + 4}
                      textAnchor="end"
                      fill="var(--vg-ink-muted)"
                      fontSize={11}
                      fontFamily="var(--font-mono)"
                    >
                      {Math.round(yCeiling / 2)}
                    </text>

                    <line
                      x1={padLeft}
                      y1={plotBottom}
                      x2={svgWidth - padRight}
                      y2={plotBottom}
                      stroke="var(--vg-line-strong)"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 10}
                      y={plotBottom + 4}
                      textAnchor="end"
                      fill="var(--vg-ink-muted)"
                      fontSize={11}
                      fontFamily="var(--font-mono)"
                    >
                      0
                    </text>

                    {areaPoints && (
                      <polygon
                        points={areaPoints}
                        fill="var(--vg-accent)"
                        fillOpacity="0.09"
                      />
                    )}

                    {hoveredIdx !== null && daily[hoveredIdx] && (
                      <line
                        x1={xFor(hoveredIdx)}
                        y1={padTop}
                        x2={xFor(hoveredIdx)}
                        y2={plotBottom}
                        stroke="var(--vg-line-strong)"
                        strokeDasharray="3 3"
                        strokeWidth={1}
                      />
                    )}

                    <polyline
                      points={activePoints}
                      fill="none"
                      stroke="var(--vg-defense)"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />

                    <polyline
                      points={gamesPoints}
                      fill="none"
                      stroke="var(--vg-accent)"
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />

                    {daily.map((row, idx) => {
                      const cx = xFor(idx);
                      const isHovered = hoveredIdx === idx;
                      const slotW =
                        daily.length > 1 ? plotW / (daily.length - 1) : plotW;
                      return (
                        <g key={row.day}>
                          <circle
                            cx={cx}
                            cy={yFor(row.activePlayers)}
                            r={isHovered ? 5 : 3.5}
                            fill="var(--vg-defense)"
                            stroke="var(--vg-surface)"
                            strokeWidth={2}
                          />
                          <circle
                            cx={cx}
                            cy={yFor(row.totalGames)}
                            r={isHovered ? 5.5 : 4}
                            fill="var(--vg-accent)"
                            stroke="var(--vg-surface)"
                            strokeWidth={2}
                          />
                          <text
                            x={cx}
                            y={plotBottom + 22}
                            textAnchor="middle"
                            fill={
                              isHovered
                                ? "var(--vg-ink)"
                                : "var(--vg-ink-muted)"
                            }
                            fontSize={11}
                            fontWeight={isHovered ? 700 : 500}
                            fontFamily="var(--font-sans)"
                          >
                            {formatAxisDay(row.day)}
                          </text>
                          <rect
                            x={cx - slotW / 2}
                            y={padTop}
                            width={slotW}
                            height={plotH + padBottom}
                            fill="transparent"
                            onMouseEnter={() => setHoveredIdx(idx)}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 board-tray p-5 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-vg-ink">
                    Mode Split
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-vg-well border border-vg-line">
                      <button
                        type="button"
                        onClick={() => setModeGroup("party")}
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer",
                          modeGroup === "party"
                            ? "bg-vg-surface text-vg-ink border border-vg-line-strong"
                            : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
                        )}
                      >
                        Party
                      </button>
                      <button
                        type="button"
                        onClick={() => setModeGroup("solo")}
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer",
                          modeGroup === "solo"
                            ? "bg-vg-surface text-vg-ink border border-vg-line-strong"
                            : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
                        )}
                      >
                        Solo
                      </button>
                    </div>

                    <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-vg-well border border-vg-line">
                      <button
                        type="button"
                        onClick={() => setModeWindow("all")}
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer",
                          modeWindow === "all"
                            ? "bg-vg-surface text-vg-ink border border-vg-line-strong"
                            : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
                        )}
                      >
                        All-time
                      </button>
                      <button
                        type="button"
                        onClick={() => setModeWindow("7d")}
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer",
                          modeWindow === "7d"
                            ? "bg-vg-surface text-vg-ink border border-vg-line-strong"
                            : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
                        )}
                      >
                        7d
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {activeModeRows.map((mode) => {
                    const pct =
                      activeModeSum > 0
                        ? Math.round((mode.count / activeModeSum) * 100)
                        : 0;
                    return (
                      <div key={mode.label} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-2 font-medium text-vg-ink">
                            <span
                              className={cn(
                                "h-2 w-2 rounded-full shrink-0",
                                mode.dotClass,
                              )}
                            />
                            <span>{mode.label}</span>
                          </span>
                          <span className="font-mono tabular-nums text-vg-ink-muted">
                            <strong
                              className={cn("font-bold", mode.textClass)}
                            >
                              {mode.count.toLocaleString()}
                            </strong>{" "}
                            <span>{pct}%</span>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-vg-well overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              mode.barClass,
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-vg-line space-y-2 text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-vg-ink-muted">
                    Playtime (Party / Solo)
                  </span>
                  <span className="font-mono font-bold text-vg-ink tabular-nums">
                    {summary
                      ? `${formatCompactPlaytime(summary.partyPlaytimeSec)} / ${formatCompactPlaytime(summary.soloPlaytimeSec)}`
                      : "—"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-vg-ink-muted">Games / Active (7d)</span>
                  <span className="font-mono font-bold text-vg-ink tabular-nums">
                    {summary ? summary.avgGamesPerActivePlayer7d : "—"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-vg-ink-muted">Returning players</span>
                  <span className="font-mono font-bold text-vg-ink tabular-nums">
                    {summary
                      ? `${summary.returningPlayers.toLocaleString()} / ${summary.totalActivePlayers.toLocaleString()}`
                      : "—"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="board-tray overflow-hidden">
            <div className="p-4 border-b border-vg-line flex items-center justify-between gap-3 flex-wrap">
              <h3 className="text-sm font-semibold text-vg-ink">
                Daily Breakdown (UTC)
              </h3>
              <span className="font-mono text-[11px] text-vg-ink-muted">
                Last 7 days
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-vg-rail/80 border-b border-vg-line text-vg-ink-muted font-semibold text-[11px]">
                  <tr>
                    <th className="px-4 py-2.5">Day</th>
                    <th className="px-4 py-2.5 text-right">Signups</th>
                    <th className="px-4 py-2.5 text-right">Active</th>
                    <th className="px-4 py-2.5 text-right">Guess Agent</th>
                    <th className="px-4 py-2.5 text-right">Third Wheel</th>
                    <th className="px-4 py-2.5 text-right">Callouts</th>
                    <th className="px-4 py-2.5 text-right">Solo</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                    <th className="px-4 py-2.5 text-right">Playtime</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-vg-line">
                  {daily.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-4 py-8 text-center text-vg-ink-muted font-mono"
                      >
                        No activity data yet
                      </td>
                    </tr>
                  ) : (
                    daily.map((row) => (
                      <tr
                        key={row.day}
                        className="hover:bg-vg-surface-alt/40 transition"
                      >
                        <td className="px-4 py-2.5 font-semibold text-vg-ink whitespace-nowrap">
                          {formatDayLabel(row.day)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                          {row.signups}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-vg-defense tabular-nums whitespace-nowrap">
                          {row.activePlayers}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-vg-mint tabular-nums whitespace-nowrap">
                          {row.guessAgent}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-vg-brass tabular-nums whitespace-nowrap">
                          {row.thirdWheel}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-vg-defense tabular-nums whitespace-nowrap">
                          {row.callouts}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-vg-accent tabular-nums whitespace-nowrap">
                          {row.soloGames}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-vg-ink tabular-nums whitespace-nowrap">
                          {row.totalGames}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                          {formatPlaytime(row.playtimeSec)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
  subClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  subClass?: string;
}) {
  return (
    <div className="board-tray p-3.5 flex flex-col gap-1.5 min-w-0">
      <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="flex items-baseline gap-2 min-w-0">
        <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
          {value}
        </span>
        {sub && (
          <span
            className={cn(
              "font-mono text-[10px] font-medium tabular-nums truncate",
              subClass ?? "text-vg-ink-muted",
            )}
          >
            {sub}
          </span>
        )}
      </div>
    </div>
  );
}
