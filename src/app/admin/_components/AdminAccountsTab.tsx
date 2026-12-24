"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Globe,
  Clock,
  Ghost,
  Mail,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminAccountsData, AdminAuthType } from "@/actions/admin";

interface AdminAccountsTabProps {
  data: AdminAccountsData | null;
  error: string | null;
  onRetry: () => void;
}

type AuthFilter = "all" | AdminAuthType;

const FILTER_OPTIONS: Array<{ id: AuthFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "google", label: "Google" },
  { id: "email", label: "Email" },
  { id: "guest", label: "Guest" },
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

export function AdminAccountsTab({ data, error, onRetry }: AdminAccountsTabProps) {
  const [filter, setFilter] = useState<AuthFilter>("all");
  const [search, setSearch] = useState("");

  const filteredAccounts = useMemo(() => {
    const rows = data?.accounts ?? [];
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "all" && row.authType !== filter) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.username.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q)
      );
    });
  }, [data?.accounts, filter, search]);

  const stats = data?.stats;

  return (
    <div className="space-y-6">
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

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <AccountStatCard
          icon={<Users className="h-4 w-4 text-vg-accent" />}
          label="Total Accounts"
          value={stats ? String(stats.total) : "—"}
          active={filter === "all"}
          onClick={() => setFilter("all")}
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
        <div className="p-4 border-b border-vg-line flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Users className="h-4 w-4 text-vg-accent" />
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
              Accounts ({filteredAccounts.length})
            </h2>
            {stats && stats.total > (data?.accounts.length ?? 0) && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-vg-surface-alt text-vg-ink-muted border border-vg-line">
                Showing latest {data?.accounts.length ?? 0} of {stats.total} accounts
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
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
                <th className="px-4 py-2.5">Matches</th>
                <th className="px-4 py-2.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-line">
              {filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-vg-ink-muted font-mono">
                    No accounts match this filter
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => (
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
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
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
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const baseClass = cn(
    "board-tray p-3.5 flex flex-col gap-1.5 text-left transition",
    onClick && "cursor-pointer hover:border-vg-line-strong",
    active && "ring-1 ring-vg-accent border-vg-accent/60",
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
          {value}
        </span>
      </button>
    );
  }

  return (
    <div className={baseClass}>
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
