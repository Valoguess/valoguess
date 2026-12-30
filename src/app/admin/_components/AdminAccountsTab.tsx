"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Gamepad2,
  Ghost,
  Globe,
  Loader2,
  Mail,
  Search,
  Send,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  deleteAdminAccountAction,
  type AdminAccountsData,
  type AdminAccountsQuery,
  type AdminAuthType,
  type AdminDateRangeQuery,
} from "@/actions/admin";
import { AdminDateRangeBar } from "./AdminDateRangeBar";
import {
  AdminSendMessageModal,
  type AdminMessageRecipient,
} from "./AdminSendMessageModal";

interface AdminAccountsTabProps {
  adminEmail: string;
  data: AdminAccountsData | null;
  error: string | null;
  query: AdminAccountsQuery;
  isLoading: boolean;
  onQueryChange: (next: AdminAccountsQuery) => void;
  onAccountDeleted: () => void;
  onRetry: () => void;
}

type AuthFilter = "all" | AdminAuthType;
type PlayedFilter = "all" | "played" | "unplayed";

const FILTER_OPTIONS: Array<{ id: AuthFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "google", label: "Google" },
  { id: "email", label: "Email" },
  { id: "guest", label: "Guest" },
];

const PLAYED_OPTIONS: Array<{ id: PlayedFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "played", label: "1+ Games" },
  { id: "unplayed", label: "0 Games" },
];

function formatJoined(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminAccountsTab({
  adminEmail,
  data,
  error,
  query,
  isLoading,
  onQueryChange,
  onAccountDeleted,
  onRetry,
}: AdminAccountsTabProps) {
  const [filter, setFilter] = useState<AuthFilter>("all");
  const [playedFilter, setPlayedFilter] = useState<PlayedFilter>("all");
  const [search, setSearch] = useState("");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [messageRecipient, setMessageRecipient] =
    useState<AdminMessageRecipient | null>(null);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await deleteAdminAccountAction(id);
      if (!res.success) {
        toast.error(res.error || "Failed to delete account");
        return;
      }
      toast.success("Account deleted");
      setConfirmingId(null);
      onAccountDeleted();
    } catch {
      toast.error("Failed to delete account");
    } finally {
      setDeletingId(null);
    }
  };

  const sortBy = query.sortBy ?? "joined";
  const sortDir = query.sortDir ?? "desc";
  const dateRange: AdminDateRangeQuery = query.dateRange ?? { preset: "lifetime" };

  const toggleSort = (column: "joined" | "matches") => {
    const nextDir = sortBy === column ? (sortDir === "desc" ? "asc" : "desc") : "desc";
    onQueryChange({ ...query, sortBy: column, sortDir: nextDir });
  };

  const filteredAccounts = useMemo(() => {
    const rows = data?.accounts ?? [];
    const q = search.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (filter !== "all" && row.authType !== filter) return false;
      if (playedFilter === "played" && row.matchCount < 1) return false;
      if (playedFilter === "unplayed" && row.matchCount > 0) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.username.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortBy === "matches") {
        return (a.matchCount - b.matchCount) * mul || b.createdAt.localeCompare(a.createdAt);
      }
      return a.createdAt.localeCompare(b.createdAt) * mul;
    });
  }, [data?.accounts, filter, playedFilter, search, sortBy, sortDir]);

  const stats = data?.stats;
  const playedPct =
    stats && stats.total > 0
      ? Math.round((stats.playedAtLeastOne / stats.total) * 100)
      : 0;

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

      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <AccountStatCard
          icon={<Users className="h-4 w-4 text-vg-accent" />}
          label="Total Accounts"
          value={stats ? String(stats.total) : "—"}
          active={filter === "all" && playedFilter === "all"}
          onClick={() => {
            setFilter("all");
            setPlayedFilter("all");
          }}
        />
        <AccountStatCard
          icon={<Gamepad2 className="h-4 w-4 text-vg-mint" />}
          label="Played 1+"
          value={stats ? `${stats.playedAtLeastOne}` : "—"}
          sub={stats && stats.total > 0 ? `${playedPct}%` : undefined}
          active={playedFilter === "played"}
          onClick={() =>
            setPlayedFilter((prev) => (prev === "played" ? "all" : "played"))
          }
        />
        <AccountStatCard
          icon={<Globe className="h-4 w-4 text-vg-defense" />}
          label="Google"
          value={stats ? String(stats.google) : "—"}
          active={filter === "google"}
          onClick={() => setFilter("google")}
        />
        <AccountStatCard
          icon={<Mail className="h-4 w-4 text-vg-mint" />}
          label="Email"
          value={stats ? String(stats.email) : "—"}
          active={filter === "email"}
          onClick={() => setFilter("email")}
        />
        <AccountStatCard
          icon={<Ghost className="h-4 w-4 text-vg-ink-muted" />}
          label="Guests"
          value={stats ? String(stats.guest) : "—"}
          active={filter === "guest"}
          onClick={() => setFilter("guest")}
        />
        <AccountStatCard
          icon={<Clock className="h-4 w-4 text-vg-brass" />}
          label="New (24h / 7d)"
          value={stats ? `${stats.new24h} / ${stats.new7d}` : "—"}
        />
        <AccountStatCard
          icon={<UserCheck className="h-4 w-4 text-vg-mint" />}
          label="Active Sessions"
          value={stats ? String(stats.activeSessions) : "—"}
        />
      </section>

      <section className="board-tray overflow-hidden">
        <div className="p-4 border-b border-vg-line flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Users className="h-4 w-4 text-vg-accent" />
              <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
                Accounts ({filteredAccounts.length})
              </h2>
              {stats && stats.total > (data?.accounts.length ?? 0) && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-vg-surface-alt text-vg-ink-muted border border-vg-line">
                  Showing {data?.accounts.length ?? 0} of {stats.total}
                </span>
              )}
            </div>

            <AdminDateRangeBar
              value={dateRange}
              isLoading={isLoading}
              onChange={(nextDateRange) =>
                onQueryChange({ ...query, dateRange: nextDateRange })
              }
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-vg-line/60">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-vg-well p-1 rounded-lg border border-vg-line">
                {FILTER_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFilter(option.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[11px] font-display font-bold uppercase tracking-wider transition cursor-pointer",
                      filter === option.id
                        ? "bg-vg-accent text-[#FAF7F0]"
                        : "text-vg-ink-muted hover:text-vg-ink",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-vg-well p-1 rounded-lg border border-vg-line">
                {PLAYED_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPlayedFilter(option.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[11px] font-display font-bold uppercase tracking-wider transition cursor-pointer",
                      playedFilter === option.id
                        ? "bg-vg-surface text-vg-ink border border-vg-line-strong shadow-xs"
                        : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, user, email..."
                className="pl-8 pr-3 h-8 rounded-lg bg-vg-well border border-vg-line text-xs text-vg-ink placeholder:text-vg-ink-muted outline-none focus:border-vg-accent w-48 sm:w-60"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-vg-rail/80 border-b border-vg-line text-vg-ink-muted font-display uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-2.5">Auth</th>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Username</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Verified</th>
                <th
                  className="px-4 py-2.5"
                  aria-sort={
                    sortBy === "matches"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("matches")}
                    className={cn(
                      "inline-flex items-center gap-1 uppercase tracking-wider cursor-pointer hover:text-vg-ink transition",
                      sortBy === "matches" && "text-vg-ink",
                    )}
                  >
                    <span>Matches</span>
                    <SortIcon active={sortBy === "matches"} dir={sortDir} />
                  </button>
                </th>
                <th
                  className="px-4 py-2.5"
                  aria-sort={
                    sortBy === "joined"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("joined")}
                    className={cn(
                      "inline-flex items-center gap-1 uppercase tracking-wider cursor-pointer hover:text-vg-ink transition",
                      sortBy === "joined" && "text-vg-ink",
                    )}
                  >
                    <span>Joined</span>
                    <SortIcon active={sortBy === "joined"} dir={sortDir} />
                  </button>
                </th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-line">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-vg-ink-muted font-mono">
                    No accounts match this filter
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => {
                  const canDelete =
                    acc.matchCount === 0 &&
                    acc.email.toLowerCase() !== adminEmail.toLowerCase();
                  const isConfirming = confirmingId === acc.id;
                  const isDeleting = deletingId === acc.id;

                  return (
                  <tr key={acc.id} className="hover:bg-vg-surface-alt/40 transition">
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <AuthBadge authType={acc.authType} />
                    </td>
                    <td className="px-4 py-2.5 font-display font-bold text-vg-ink whitespace-nowrap">
                      {acc.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-vg-ink-soft whitespace-nowrap">
                      {acc.username}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {acc.authType === "guest" ? (
                        <span className="text-vg-ink-muted italic">Guest session</span>
                      ) : (
                        <span className="font-mono text-vg-ink-soft">{acc.email}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      {acc.authType === "guest" ? (
                        <span className="text-vg-ink-muted">—</span>
                      ) : acc.emailVerified ? (
                        <span className="inline-flex items-center gap-1 text-vg-mint font-display font-bold text-[10px] uppercase">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Yes
                        </span>
                      ) : (
                        <span className="text-vg-ink-muted font-display font-bold text-[10px] uppercase">
                          No
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold text-vg-ink tabular-nums whitespace-nowrap">
                      {acc.matchCount}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-vg-ink-muted whitespace-nowrap">
                      {formatJoined(acc.createdAt)}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleConfirmDelete(acc.id)}
                              className="px-2.5 py-1 rounded-md bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer hover:brightness-105 disabled:opacity-50"
                            >
                              {isDeleting && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              <span>Confirm</span>
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmingId(null)}
                              className="px-2 py-1 rounded-md border border-vg-line bg-vg-well text-vg-ink-muted hover:text-vg-ink text-[10px] font-display font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setMessageRecipient({
                                  userId: acc.id,
                                  userName: acc.name,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-vg-line bg-vg-well text-vg-ink-muted hover:text-vg-ink hover:border-vg-brass/60 text-[10px] font-display font-bold uppercase tracking-wider cursor-pointer transition"
                              title={`Send notification to ${acc.name}`}
                            >
                              <Send className="h-3 w-3" />
                              <span>Message</span>
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setConfirmingId(acc.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-vg-line bg-vg-well text-vg-ink-muted hover:text-vg-accent hover:border-vg-accent/50 text-[10px] font-display font-bold uppercase tracking-wider cursor-pointer transition"
                                title="Delete 0-match account"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Delete</span>
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AdminSendMessageModal
        recipient={messageRecipient}
        onClose={() => setMessageRecipient(null)}
      />
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown className="h-3 w-3 opacity-50" />;
  return dir === "asc" ? (
    <ArrowUp className="h-3 w-3 text-vg-accent" />
  ) : (
    <ArrowDown className="h-3 w-3 text-vg-accent" />
  );
}

function AuthBadge({ authType }: { authType: AdminAuthType }) {
  if (authType === "google") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-vg-defense-bg text-vg-defense border border-vg-defense/30">
        Google
      </span>
    );
  }
  if (authType === "email") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-vg-mint-bg text-vg-mint border border-vg-mint/30">
        Email
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-vg-surface-alt text-vg-ink-muted border border-vg-line">
      Guest
    </span>
  );
}

function AccountStatCard({
  icon,
  label,
  value,
  sub,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const baseClass = cn(
    "board-tray p-3.5 flex flex-col gap-1.5 text-left transition",
    onClick && "cursor-pointer hover:border-vg-line-strong",
    active && "ring-1 ring-vg-accent border-vg-accent/60",
  );

  const content = (
    <>
      <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
          {value}
        </span>
        {sub && (
          <span className="font-mono text-[11px] font-semibold text-vg-mint tabular-nums">
            {sub}
          </span>
        )}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
