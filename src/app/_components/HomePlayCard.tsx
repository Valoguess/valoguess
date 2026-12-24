"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  Shuffle,
  Swords,
  Users,
} from "lucide-react";
import { useSession, signIn } from "@/lib/auth-client";
import { updateUser, updateUserProfile } from "@/actions/user";
import { AGENT_BANNERS } from "@/consts";
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";

type SelectedGameMode = "GUESS_AGENT" | "CALLOUTS";

export function HomePlayCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const initialJoinParam =
    searchParams
      .get("join")
      ?.trim()
      .replace(/^#/, "")
      .toLowerCase() ?? "";
  const queryMode = searchParams.get("mode")?.toLowerCase();

  const [nickname, setNickname] = useState("");
  const [nicknameInitialized, setNicknameInitialized] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [mode, setMode] = useState<SelectedGameMode>(
    queryMode === "callouts" ? "CALLOUTS" : "GUESS_AGENT",
  );
  const [joinCode, setJoinCode] = useState(initialJoinParam);
  const [isInviteView, setIsInviteView] = useState(Boolean(initialJoinParam));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (nicknameInitialized) return;
    const sessionName = session?.user?.name;
    if (sessionName && !sessionName.startsWith("Guest.")) {
      setNickname(sessionName);
      setNicknameInitialized(true);
    }
    const sessionBanner = (session?.user as { banner?: string } | undefined)
      ?.banner;
    if (sessionBanner) {
      const idx = AGENT_BANNERS.findIndex((b) => b.id === sessionBanner);
      if (idx >= 0) {
        setBannerIndex(idx);
      }
    }
  }, [session?.user, nicknameInitialized]);

  const selectedBanner = AGENT_BANNERS[bannerIndex] ?? AGENT_BANNERS[0]!;
  const isSignedInAccount = Boolean(
    session?.user && !session.user.isAnonymous,
  );

  const prevBanner = () => {
    setBannerIndex(
      (idx) => (idx - 1 + AGENT_BANNERS.length) % AGENT_BANNERS.length,
    );
  };

  const nextBanner = () => {
    setBannerIndex((idx) => (idx + 1) % AGENT_BANNERS.length);
  };

  const randomBanner = () => {
    if (AGENT_BANNERS.length <= 1) return;
    let next = bannerIndex;
    while (next === bannerIndex) {
      next = Math.floor(Math.random() * AGENT_BANNERS.length);
    }
    setBannerIndex(next);
  };

  const ensureSessionAndGo = async (targetUrl: string) => {
    setIsSubmitting(true);
    setError(null);

    try {
      let currentUser = session?.user ?? null;

      if (!currentUser) {
        const res = await signIn.anonymous();
        if (res?.error) {
          setError(
            res.error.message || "Could not start a guest session. Try again.",
          );
          setIsSubmitting(false);
          return;
        }
      }

      const trimmedName = nickname.trim();
      if (trimmedName.length >= 2 && trimmedName !== currentUser?.name) {
        await updateUser({ name: trimmedName }).catch(() => null);
      }

      const currentTagline = (
        currentUser as { tagline?: string | null } | undefined
      )?.tagline;
      await updateUserProfile({
        banner: selectedBanner.id,
        tagline: currentTagline || "New Player",
      }).catch(() => null);

      router.push(targetUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  const handleHost = async (e: React.FormEvent) => {
    e.preventDefault();
    const modeQuery = mode === "CALLOUTS" ? "callouts" : "guess-agent";
    await ensureSessionAndGo(`/lobby?mode=${modeQuery}`);
  };

  const handleJoin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = joinCode.trim().replace(/^#/, "").toLowerCase();
    if (!clean) {
      setError("Enter a room code to join a friend's table.");
      return;
    }
    await ensureSessionAndGo(`/lobby?party=${encodeURIComponent(clean)}`);
  };

  return (
    <div className="board-tray p-4 sm:p-5 w-full max-w-md flex flex-col gap-4">
      {isInviteView && initialJoinParam ? (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#E5A93C] text-[#1D1E20]">
          <span className="text-xs font-display font-extrabold uppercase tracking-wider">
            Invited to room #{initialJoinParam.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={() => setIsInviteView(false)}
            className="text-[11px] font-body font-bold underline underline-offset-2 cursor-pointer"
          >
            Host instead
          </button>
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <div className="card-standee p-1 shrink-0">
          <div className="relative h-14 w-14 rounded-lg overflow-hidden bg-[#1D1E20]">
            <AgentPortrait
              src={selectedBanner.iconPath}
              alt={selectedBanner.name}
              className="object-cover object-top"
            />
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="font-display text-sm font-black text-vg-ink block leading-tight truncate">
                {selectedBanner.name}
              </span>
              <span className="text-[11px] text-vg-ink-muted block leading-tight">
                {selectedBanner.role}
              </span>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={prevBanner}
                disabled={isSubmitting}
                aria-label="Previous agent avatar"
                className="token-btn-surface h-8 w-8 flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextBanner}
                disabled={isSubmitting}
                aria-label="Next agent avatar"
                className="token-btn-surface h-8 w-8 flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={randomBanner}
                disabled={isSubmitting}
                aria-label="Random agent avatar"
                title="Random agent"
                className="token-btn-surface h-8 w-8 flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={isInviteView && initialJoinParam ? handleJoin : handleHost}
        className="flex flex-col gap-3.5"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="home-nickname"
            className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-soft"
          >
            Nickname
          </label>
          <input
            id="home-nickname"
            type="text"
            maxLength={24}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Pick a nickname (e.g. Ace)"
            disabled={isSubmitting}
            className="h-11 w-full px-3.5 rounded-lg bg-vg-well border border-vg-line focus:border-vg-accent text-sm text-vg-ink placeholder:text-vg-ink-muted outline-none transition disabled:opacity-60"
          />
        </div>

        {!isInviteView && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("GUESS_AGENT")}
              disabled={isSubmitting}
              className={cn(
                "p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1",
                mode === "GUESS_AGENT"
                  ? "bg-vg-surface-alt border-vg-accent ring-1 ring-vg-accent/50"
                  : "bg-vg-canvas/60 border-vg-line hover:border-vg-line-strong",
              )}
            >
              <div className="flex items-center gap-1.5">
                <Swords
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    mode === "GUESS_AGENT"
                      ? "text-vg-accent"
                      : "text-vg-ink-muted",
                  )}
                />
                <span className="font-display text-xs font-black text-vg-ink truncate">
                  Guess the Agent
                </span>
              </div>
              <span className="text-[11px] text-vg-ink-muted">
                1v1 · 30 agents
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMode("CALLOUTS")}
              disabled={isSubmitting}
              className={cn(
                "p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1",
                mode === "CALLOUTS"
                  ? "bg-vg-defense-bg border-vg-defense ring-1 ring-vg-defense/50"
                  : "bg-vg-canvas/60 border-vg-line hover:border-vg-line-strong",
              )}
            >
              <div className="flex items-center gap-1.5">
                <Users
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    mode === "CALLOUTS"
                      ? "text-vg-defense"
                      : "text-vg-ink-muted",
                  )}
                />
                <span className="font-display text-xs font-black text-vg-ink truncate">
                  Callouts
                </span>
              </div>
              <span className="text-[11px] text-vg-ink-muted">
                4–10p · 5×5 words
              </span>
            </button>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-vg-accent bg-vg-accent/10 border border-vg-accent/30 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="token-btn-red h-12 w-full font-display text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition hover:brightness-105 active:translate-y-0.5 cursor-pointer disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Opening table…</span>
            </>
          ) : isInviteView && initialJoinParam ? (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Join Room #{initialJoinParam.toUpperCase()}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Create Table &amp; Play</span>
            </>
          )}
        </button>
      </form>

      {!isInviteView && (
        <>
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-vg-line" />
            <span className="text-[11px] font-medium text-vg-ink-muted">
              or join with code
            </span>
            <span className="h-px flex-1 bg-vg-line" />
          </div>

          <form onSubmit={handleJoin} className="flex items-center gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="A1B2C3"
              aria-label="Room code"
              disabled={isSubmitting}
              className="flex-1 h-10 px-3 rounded-lg bg-vg-well border border-vg-line focus:border-vg-accent font-mono text-xs font-bold uppercase tracking-widest text-vg-ink placeholder:text-vg-ink-muted outline-none"
            />
            <button
              type="submit"
              disabled={isSubmitting || !joinCode.trim()}
              className="token-btn-surface h-10 px-4 font-display text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            >
              <span>Join</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </>
      )}

      <div className="pt-1 border-t border-vg-line flex items-center justify-between gap-2 text-xs text-vg-ink-muted">
        {isSignedInAccount ? (
          <>
            <span className="truncate">Signed in as {session?.user?.name}</span>
            <Link
              href="/lobby"
              className="font-display font-bold text-vg-ink hover:text-vg-accent transition shrink-0"
            >
              Go to Lobby →
            </Link>
          </>
        ) : (
          <>
            <span>No account needed</span>
            <Link
              href="/login"
              className="font-display font-bold text-vg-ink hover:text-vg-accent underline underline-offset-4 transition shrink-0"
            >
              Sign in with Google
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
