"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Activity,
  Users,
  Radio,
  Gamepad2,
  Cpu,
  Clock,
  RefreshCw,
  ShieldCheck,
  Search,
  ArrowLeft,
  Circle,
  UserRound,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  getAdminOverviewAction,
  getAdminAccountsAction,
  getAdminMatchesAction,
  getAdminAnalyticsAction,
  getAdminFeedbackAction,
  type AdminOverviewData,
  type AdminWebAppStats,
  type AdminAccountsData,
  type AdminAccountsQuery,
  type AdminMatchesData,
  type AdminMatchesQuery,
  type AdminAnalyticsData,
  type AdminFeedbackData,
} from "@/actions/admin";
import { AdminAccountsTab } from "./AdminAccountsTab";
import { AdminMatchesTab } from "./AdminMatchesTab";
import { AdminAnalyticsTab } from "./AdminAnalyticsTab";
import { AdminFeedbackTab } from "./AdminFeedbackTab";

interface AdminDashboardProps {
  adminEmail: string;
  initialOverview: AdminOverviewData | null;
  initialOverviewError: string | null;
  initialWebApp: AdminWebAppStats | null;
  initialAccounts: AdminAccountsData | null;
  initialAccountsError: string | null;
  initialMatches: AdminMatchesData | null;
  initialMatchesError: string | null;
  initialAnalytics: AdminAnalyticsData | null;
  initialAnalyticsError: string | null;
  initialFeedback: AdminFeedbackData | null;
  initialFeedbackError: string | null;
}

type AdminTab = "live" | "accounts" | "matches" | "analytics" | "feedback";

function formatUptime(sec: number): string {
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m ${sec % 60}s`;
}

function formatAgo(timestamp: number | null, serverTime: number): string {
  if (!timestamp) return "—";
  const diffSec = Math.max(0, Math.floor((serverTime - timestamp) / 1000));
  if (diffSec < 5) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function AdminDashboard({
  adminEmail,
  initialOverview,
  initialOverviewError,
  initialWebApp,
  initialAccounts,
  initialAccountsError,
  initialMatches,
  initialMatchesError,
  initialAnalytics,
  initialAnalyticsError,
  initialFeedback,
  initialFeedbackError,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("live");

  const [overview, setOverview] = useState<AdminOverviewData | null>(initialOverview);
  const [overviewError, setOverviewError] = useState<string | null>(initialOverviewError);
  const [webApp, setWebApp] = useState<AdminWebAppStats | null>(initialWebApp);

  const [accounts, setAccounts] = useState<AdminAccountsData | null>(initialAccounts);
  const [accountsError, setAccountsError] = useState<string | null>(initialAccountsError);
  const [accountsQuery, setAccountsQuery] = useState<AdminAccountsQuery>({
    dateRange: { preset: "lifetime" },
    sortBy: "joined",
    sortDir: "desc",
  });

  const [matches, setMatches] = useState<AdminMatchesData | null>(initialMatches);
  const [matchesError, setMatchesError] = useState<string | null>(initialMatchesError);
  const [matchesQuery, setMatchesQuery] = useState<AdminMatchesQuery>({
    dateRange: { preset: "lifetime" },
    sortBy: "played",
    sortDir: "desc",
  });

  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(initialAnalytics);
  const [analyticsError, setAnalyticsError] = useState<string | null>(initialAnalyticsError);

  const [feedback, setFeedback] = useState<AdminFeedbackData | null>(initialFeedback);
  const [feedbackError, setFeedbackError] = useState<string | null>(initialFeedbackError);

  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [isMatchesLoading, setIsMatchesLoading] = useState(false);
  const [lastLiveUpdatedAt, setLastLiveUpdatedAt] = useState<number | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [search, setSearch] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const liveSyncingRef = useRef(false);

  useEffect(() => {
    if (initialOverview?.server.serverTime) {
      setLastLiveUpdatedAt(Date.now());
    }
  }, [initialOverview?.server.serverTime]);

  const fetchOverview = useCallback(async () => {
    if (liveSyncingRef.current) return;
    liveSyncingRef.current = true;
    setIsLiveSyncing(true);
    try {
      const res = await getAdminOverviewAction();
      if (res.webApp) {
        setWebApp(res.webApp);
      }
      if (res.success && res.data) {
        setOverview(res.data);
        setOverviewError(null);
        setLastLiveUpdatedAt(Date.now());
      } else {
        setOverviewError(res.error ?? "Failed to load admin overview");
      }
    } finally {
      liveSyncingRef.current = false;
      setIsLiveSyncing(false);
    }
  }, []);

  const fetchAccounts = useCallback(
    async (nextQuery?: AdminAccountsQuery) => {
      const targetQuery = nextQuery ?? accountsQuery;
      setIsAccountsLoading(true);
      try {
        const res = await getAdminAccountsAction(targetQuery);
        if (res.success && res.data) {
          setAccounts(res.data);
          setAccountsError(null);
        } else {
          setAccountsError(res.error ?? "Failed to load accounts");
        }
      } finally {
        setIsAccountsLoading(false);
      }
    },
    [accountsQuery],
  );

  const fetchMatches = useCallback(
    async (nextQuery?: AdminMatchesQuery) => {
      const targetQuery = nextQuery ?? matchesQuery;
      setIsMatchesLoading(true);
      try {
        const res = await getAdminMatchesAction(targetQuery);
        if (res.success && res.data) {
          setMatches(res.data);
          setMatchesError(null);
        } else {
          setMatchesError(res.error ?? "Failed to load matches");
        }
      } finally {
        setIsMatchesLoading(false);
      }
    },
    [matchesQuery],
  );

  const fetchAnalytics = useCallback(async () => {
    const res = await getAdminAnalyticsAction();
    if (res.success && res.data) {
      setAnalytics(res.data);
      setAnalyticsError(null);
    } else {
      setAnalyticsError(res.error ?? "Failed to load analytics");
    }
  }, []);

  const fetchFeedback = useCallback(async () => {
    const res = await getAdminFeedbackAction();
    if (res.success && res.data) {
      setFeedback(res.data);
      setFeedbackError(null);
    } else {
      setFeedbackError(res.error ?? "Failed to load feedback");
    }
  }, []);

  const refreshAllTabs = useCallback(async () => {
    if (isRefreshingAll) return;
    setIsRefreshingAll(true);
    try {
      await Promise.allSettled([
        fetchOverview(),
        fetchAccounts(),
        fetchMatches(),
        fetchAnalytics(),
        fetchFeedback(),
      ]);
    } finally {
      setIsRefreshingAll(false);
    }
  }, [
    isRefreshingAll,
    fetchOverview,
    fetchAccounts,
    fetchMatches,
    fetchAnalytics,
    fetchFeedback,
  ]);

  useEffect(() => {
    if (!autoRefresh || activeTab !== "live") return;
    const id = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      void fetchOverview();
    }, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, activeTab, fetchOverview]);

  const filteredPlayers = useMemo(() => {
    const players = overview?.players ?? [];
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      if (onlineOnly && !p.online) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.partyId ?? "").toLowerCase().includes(q) ||
        (p.gameId ?? "").toLowerCase().includes(q)
      );
    });
  }, [overview?.players, search, onlineOnly]);

  const server = overview?.server;

  return (
    <div className="min-h-dvh w-full bg-tabletop text-vg-ink font-body">
      <header className="border-b border-vg-line bg-vg-rail sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/lobby"
              className="token-btn-surface p-2 text-vg-ink hover:brightness-105 transition shrink-0"
              title="Back to Lobby"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-display font-extrabold uppercase tracking-widest text-vg-accent">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin Monitor</span>
              </div>
              <p className="text-xs text-vg-ink-muted truncate">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void refreshAllTabs()}
              disabled={isRefreshingAll}
              title="Refresh all tabs"
              aria-label="Refresh all tabs"
              className="token-btn-surface px-3 py-1.5 text-xs font-display font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  isRefreshingAll && "animate-spin text-vg-accent",
                )}
              />
              <span className="hidden sm:inline">Refresh All</span>
            </button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-vg-well border border-vg-line w-fit overflow-x-auto max-w-full">
          <TabButton
            active={activeTab === "live"}
            onClick={() => setActiveTab("live")}
            icon={<Radio className="h-3.5 w-3.5" />}
            label="Live Server"
            badge={server ? String(server.onlinePlayers) : undefined}
          />
          <TabButton
            active={activeTab === "accounts"}
            onClick={() => setActiveTab("accounts")}
            icon={<UserRound className="h-3.5 w-3.5" />}
            label="Accounts"
            badge={accounts ? String(accounts.stats.total) : undefined}
          />
          <TabButton
            active={activeTab === "matches"}
            onClick={() => setActiveTab("matches")}
            icon={<Gamepad2 className="h-3.5 w-3.5" />}
            label="Matches"
            badge={matches ? String(matches.stats.total) : undefined}
          />
          <TabButton
            active={activeTab === "analytics"}
            onClick={() => setActiveTab("analytics")}
            icon={<BarChart3 className="h-3.5 w-3.5" />}
            label="Analytics"
            badge={analytics ? `${analytics.summary.wau7d} 7d` : undefined}
          />
          <TabButton
            active={activeTab === "feedback"}
            onClick={() => setActiveTab("feedback")}
            icon={<MessageSquare className="h-3.5 w-3.5" />}
            label="Feedback"
            badge={feedback ? String(feedback.total) : undefined}
          />
        </div>

        {activeTab === "live" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-vg-surface border border-vg-line">
              <div className="flex items-center gap-2 text-xs text-vg-ink-muted min-w-0">
                {isLiveSyncing ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-vg-mint shrink-0" />
                ) : (
                  <Circle
                    className={cn(
                      "h-2 w-2 shrink-0",
                      autoRefresh
                        ? "fill-vg-mint text-vg-mint animate-pulse"
                        : "fill-vg-ink-muted text-vg-ink-muted",
                    )}
                  />
                )}
                <span className="truncate">
                  {isLiveSyncing
                    ? "Updating live server…"
                    : lastLiveUpdatedAt
                      ? "Live server updated"
                      : "Waiting for live sync"}
                </span>
                {!isLiveSyncing && lastLiveUpdatedAt && (
                  <span className="font-mono tabular-nums text-vg-ink-soft shrink-0">
                    {new Date(lastLiveUpdatedAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAutoRefresh((prev) => !prev)}
                className={cn(
                  "px-2.5 py-1 rounded-lg border text-[11px] font-display font-bold uppercase tracking-wider transition cursor-pointer shrink-0",
                  autoRefresh
                    ? "bg-vg-mint-bg border-vg-mint/40 text-vg-mint"
                    : "bg-vg-well border-vg-line text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                {autoRefresh ? "Auto · 5s" : "Auto paused"}
              </button>
            </div>

            {overviewError && (
              <div className="board-tray border-vg-accent/50 p-4 text-sm text-vg-accent flex items-center justify-between gap-3">
                <span>{overviewError}</span>
                <button
                  type="button"
                  onClick={() => void fetchOverview()}
                  className="token-btn-red px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider cursor-pointer shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              <StatTile
                icon={<Radio className="h-4 w-4 text-vg-mint" />}
                label="Sockets"
                value={server ? String(server.connectedSockets) : "—"}
              />
              <StatTile
                icon={<Users className="h-4 w-4 text-vg-accent" />}
                label="Online"
                value={server ? `${server.onlinePlayers} / ${server.trackedPlayers}` : "—"}
              />
              <StatTile
                icon={<Activity className="h-4 w-4 text-vg-brass" />}
                label="Parties"
                value={server ? String(server.activeParties) : "—"}
              />
              <StatTile
                icon={<Gamepad2 className="h-4 w-4 text-vg-defense" />}
                label="Games"
                value={server ? String(server.activeGames) : "—"}
              />
              <StatTile
                icon={<Cpu className="h-4 w-4 text-vg-ink-soft" />}
                label="Socket Mem"
                value={server ? `${server.rssMB} MB` : "—"}
              />
              <StatTile
                icon={<Clock className="h-4 w-4 text-vg-ink-soft" />}
                label="Socket Uptime"
                value={server ? formatUptime(server.uptimeSec) : "—"}
              />
              <StatTile
                icon={<Cpu className="h-4 w-4 text-vg-defense" />}
                label="Web Mem"
                value={webApp ? `${webApp.rssMB} MB` : "—"}
              />
              <StatTile
                icon={<Clock className="h-4 w-4 text-vg-defense" />}
                label="Web Uptime"
                value={webApp ? formatUptime(webApp.uptimeSec) : "—"}
              />
            </section>

            <section className="board-tray overflow-hidden">
              <div className="p-4 border-b border-vg-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-vg-accent" />
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
                    Players ({filteredPlayers.length})
                  </h2>
                  {server && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-vg-mint-bg text-vg-mint border border-vg-mint/30">
                      redis: {server.redisStatus}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlineOnly((prev) => !prev)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-lg border text-[11px] font-display font-bold uppercase tracking-wider cursor-pointer transition",
                      onlineOnly
                        ? "bg-vg-accent border-vg-accent text-[#FAF7F0]"
                        : "bg-vg-well border-vg-line text-vg-ink-soft",
                    )}
                  >
                    Online Only
                  </button>

                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search player, id, code..."
                      className="pl-8 pr-3 h-8 rounded-lg bg-vg-well border border-vg-line text-xs text-vg-ink placeholder:text-vg-ink-muted outline-none focus:border-vg-accent w-48 sm:w-60"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-vg-rail/80 border-b border-vg-line text-vg-ink-muted font-display uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Name</th>
                      <th className="px-4 py-2.5">Player ID</th>
                      <th className="px-4 py-2.5">Socket ID</th>
                      <th className="px-4 py-2.5">Party</th>
                      <th className="px-4 py-2.5">Game</th>
                      <th className="px-4 py-2.5">Heartbeat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-vg-line">
                    {filteredPlayers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-vg-ink-muted font-mono">
                          No active players found
                        </td>
                      </tr>
                    ) : (
                      filteredPlayers.map((player) => (
                        <tr key={player.id} className="hover:bg-vg-surface-alt/40 transition">
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase",
                                player.online
                                  ? "bg-vg-mint-bg text-vg-mint border border-vg-mint/30"
                                  : "bg-vg-surface-alt text-vg-ink-muted border border-vg-line",
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full",
                                  player.online ? "bg-vg-mint" : "bg-vg-ink-muted",
                                )}
                              />
                              {player.online ? "Online" : "Offline"}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-display font-bold text-vg-ink whitespace-nowrap">
                            {player.name}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-vg-ink-soft whitespace-nowrap">
                            {player.id.slice(0, 12)}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-vg-ink-muted whitespace-nowrap">
                            {player.socketId ? player.socketId.slice(0, 12) : "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-vg-ink whitespace-nowrap">
                            {player.partyId ? player.partyId.toUpperCase() : "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-vg-defense whitespace-nowrap">
                            {player.gameId ? player.gameId.slice(0, 10) : "—"}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-vg-ink-muted whitespace-nowrap">
                            {formatAgo(player.lastHeartbeatAt, server?.serverTime ?? Date.now())}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="board-tray overflow-hidden">
                <div className="p-4 border-b border-vg-line flex items-center gap-2">
                  <Activity className="h-4 w-4 text-vg-brass" />
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
                    Active Parties ({overview?.parties.length ?? 0})
                  </h2>
                </div>

                <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                  {!overview || overview.parties.length === 0 ? (
                    <div className="p-6 text-center text-xs font-mono text-vg-ink-muted">
                      No active parties
                    </div>
                  ) : (
                    overview.parties.map((party) => (
                      <div
                        key={party.id}
                        className="tile-well p-3 border border-vg-line flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-vg-accent">
                              #{party.id.toUpperCase()}
                            </span>
                            {party.lastGameMode && (
                              <span className="text-[10px] font-display font-bold uppercase px-1.5 py-0.5 rounded-sm bg-vg-surface border border-vg-line text-vg-ink-soft">
                                {party.lastGameMode === "CALLOUTS"
                                  ? "Callouts"
                                  : party.lastGameMode === "THIRD_WHEEL"
                                    ? "Third Wheel"
                                    : "Guess Agent"}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-vg-ink-muted truncate mt-1">
                            {party.members.map((m) => m.name).join(", ")}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-bold text-vg-ink shrink-0">
                          {party.memberCount}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="board-tray overflow-hidden">
                <div className="p-4 border-b border-vg-line flex items-center gap-2">
                  <Gamepad2 className="h-4 w-4 text-vg-defense" />
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
                    Active Games ({overview?.games.length ?? 0})
                  </h2>
                </div>

                <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                  {!overview || overview.games.length === 0 ? (
                    <div className="p-6 text-center text-xs font-mono text-vg-ink-muted">
                      No active games
                    </div>
                  ) : (
                    overview.games.map((game) => (
                      <div
                        key={game.id}
                        className="tile-well p-3 border border-vg-line flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-extrabold text-xs text-vg-ink">
                              {game.mode === "CALLOUTS"
                                ? "Callouts"
                                : game.mode === "THIRD_WHEEL"
                                  ? "Third Wheel"
                                  : "Guess Agent"}
                            </span>
                            <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-sm bg-vg-defense-bg text-vg-defense border border-vg-defense/30">
                              {game.status}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-vg-ink-muted mt-1">
                            {game.id.slice(0, 12)} · Turn {game.turnNumber}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-bold text-vg-ink shrink-0">
                          {game.playerCount}p
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === "accounts" && (
          <AdminAccountsTab
            adminEmail={adminEmail}
            data={accounts}
            error={accountsError}
            query={accountsQuery}
            isLoading={isAccountsLoading || isRefreshingAll}
            onQueryChange={(next) => {
              setAccountsQuery(next);
              void fetchAccounts(next);
            }}
            onAccountDeleted={() => void fetchAccounts()}
            onRetry={() => void fetchAccounts()}
          />
        )}

        {activeTab === "matches" && (
          <AdminMatchesTab
            data={matches}
            error={matchesError}
            query={matchesQuery}
            isLoading={isMatchesLoading || isRefreshingAll}
            onQueryChange={(next) => {
              setMatchesQuery(next);
              void fetchMatches(next);
            }}
            onRetry={() => void fetchMatches()}
          />
        )}

        {activeTab === "analytics" && (
          <AdminAnalyticsTab
            data={analytics}
            error={analyticsError}
            onRetry={() => void fetchAnalytics()}
          />
        )}

        {activeTab === "feedback" && (
          <AdminFeedbackTab
            data={feedback}
            error={feedbackError}
            onRetry={() => void fetchFeedback()}
          />
        )}
      </main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-display font-extrabold uppercase tracking-wider transition cursor-pointer whitespace-nowrap",
        active
          ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-sm"
          : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
      )}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && (
        <span
          className={cn(
            "px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold tabular-nums",
            active ? "bg-vg-accent/15 text-vg-accent" : "bg-vg-surface-alt text-vg-ink-muted",
          )}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="board-tray p-3.5 flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
        {icon}
        <span>{label}</span>
      </div>
      <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
        {value}
      </span>
    </div>
  );
}
