"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Play, Shuffle } from "lucide-react";
import { useSession, signIn, updateUser as updateAuthUser } from "@/lib/auth-client";
import { updateUserProfile } from "@/actions/user";
import { PLAYER_BANNERS } from "@/consts/banners";
import { AgentPortrait } from "@/components/AgentPortrait";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";
import { cn } from "@/lib/utils";

export type SelectedGameMode =
  | "SOLO_DAILY"
  | "GUESS_AGENT"
  | "THIRD_WHEEL"
  | "CALLOUTS";

interface HomePlayCardProps {
  selectedMode?: SelectedGameMode;
  onModeChange?: (mode: SelectedGameMode) => void;
  className?: string;
}

export function HomePlayCard({
  selectedMode,
  onModeChange,
  className,
}: HomePlayCardProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, refetch } = useSession();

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
  const [internalMode, setInternalMode] = useState<SelectedGameMode>(
    queryMode === "callouts"
      ? "CALLOUTS"
      : queryMode === "third-wheel"
        ? "THIRD_WHEEL"
        : queryMode === "guess-agent"
          ? "GUESS_AGENT"
          : "SOLO_DAILY",
  );
  const mode = selectedMode ?? internalMode;
  const isSolo = mode === "SOLO_DAILY";
  const [lastPartyMode, setLastPartyMode] = useState<
    Exclude<SelectedGameMode, "SOLO_DAILY">
  >(mode !== "SOLO_DAILY" ? mode : "GUESS_AGENT");
  const setMode = (nextMode: SelectedGameMode) => {
    if (nextMode !== "SOLO_DAILY") {
      setLastPartyMode(nextMode);
    }
    setInternalMode(nextMode);
    onModeChange?.(nextMode);
  };
  const [joinCode, setJoinCode] = useState(initialJoinParam);
  const [isInviteView, setIsInviteView] = useState(Boolean(initialJoinParam));
  const [showCodeInput, setShowCodeInput] = useState(false);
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
      const idx = PLAYER_BANNERS.findIndex((b) => b.id === sessionBanner);
      if (idx >= 0) {
        setBannerIndex(idx);
      }
    }
  }, [session?.user, nicknameInitialized]);

  const selectedBanner = PLAYER_BANNERS[bannerIndex] ?? PLAYER_BANNERS[0]!;

  const cycleBanner = () => {
    setBannerIndex((idx) => (idx + 1) % PLAYER_BANNERS.length);
  };

  const ensureSessionAndGo = async (targetUrl: string) => {
    const rawTrimmed = nickname.trim();
    const cleanedName = sanitizeDisplayName(nickname);
    if (rawTrimmed.length > 0 && cleanedName.length === 0) {
      setError("Display name contains unsupported invisible characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const currentUser = session?.user ?? null;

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

      if (cleanedName.length >= 1 && cleanedName !== currentUser?.name) {
        const nameRes = await updateAuthUser({ name: cleanedName });
        if (nameRes?.error) {
          setError(
            nameRes.error.message || "Could not update nickname. Try again.",
          );
          setIsSubmitting(false);
          return;
        }
      }

      const currentTagline = (
        currentUser as { tagline?: string | null } | undefined
      )?.tagline;
      await updateUserProfile({
        banner: selectedBanner.id,
        tagline: currentTagline || "New Player",
      }).catch(() => null);

      await refetch({ query: { disableCookieCache: true } });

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
    const modeQuery =
      mode === "SOLO_DAILY"
        ? "solo"
        : mode === "CALLOUTS"
          ? "callouts"
          : mode === "THIRD_WHEEL"
            ? "third-wheel"
            : "guess-agent";
    await ensureSessionAndGo(`/lobby?mode=${modeQuery}`);
  };

  const handleJoin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = joinCode.trim().replace(/^#/, "").toLowerCase();
    if (!clean) {
      setError("Enter a room code to join.");
      return;
    }
    await ensureSessionAndGo(`/lobby?party=${encodeURIComponent(clean)}`);
  };

  return (
    <div className={cn("board-tray p-4 sm:p-5 w-full max-w-[400px] flex flex-col gap-3.5", className)}>
      {isInviteView && initialJoinParam ? (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#E5A93C] text-[#1D1E20]">
          <span className="text-xs font-display font-extrabold tracking-wide">
            Room #{initialJoinParam.toUpperCase()}
          </span>
          <button
            type="button"
            onClick={() => setIsInviteView(false)}
            className="text-xs font-semibold underline underline-offset-2 cursor-pointer"
          >
            Host instead
          </button>
        </div>
      ) : null}

      <form
        onSubmit={isInviteView && initialJoinParam ? handleJoin : handleHost}
        className="flex flex-col gap-3.5"
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={cycleBanner}
            disabled={isSubmitting}
            title={`Card: ${selectedBanner.name} — click to switch`}
            aria-label={`Switch player card (current: ${selectedBanner.name})`}
            className="relative h-12 w-12 rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-card-border shadow-[0_2px_0_var(--vg-card-edge)] shrink-0 cursor-pointer group disabled:opacity-50"
          >
            <AgentPortrait
              src={selectedBanner.cardPath}
              alt={selectedBanner.name}
              className="object-cover object-top group-hover:scale-105 transition-transform"
            />
            <span className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-md bg-vg-surface/90 border border-vg-line flex items-center justify-center">
              <Shuffle className="h-2.5 w-2.5 text-vg-ink" />
            </span>
          </button>

          <input
            type="text"
            aria-label="Nickname"
            maxLength={16}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Your nickname"
            disabled={isSubmitting}
            className="flex-1 h-12 px-3.5 rounded-lg bg-vg-well border border-vg-line focus:border-vg-accent text-sm text-vg-ink placeholder:text-vg-ink-muted outline-none transition disabled:opacity-60"
          />
        </div>

        {!isInviteView && (
          <div className="flex flex-col gap-2">
            <div className="tile-well p-1 border border-vg-line grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setMode("SOLO_DAILY")}
                disabled={isSubmitting}
                aria-pressed={isSolo}
                className={cn(
                  "h-10 px-3 rounded-md text-xs font-display font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap",
                  isSolo
                    ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-mint/60"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                <span>Solo</span>
                <span className="font-mono text-[10px] opacity-65">1p</span>
              </button>

              <button
                type="button"
                onClick={() => setMode(lastPartyMode)}
                disabled={isSubmitting}
                aria-pressed={!isSolo}
                className={cn(
                  "h-10 px-3 rounded-md text-xs font-display font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap",
                  !isSolo
                    ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-line"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                <span>Party</span>
                <span className="font-mono text-[10px] opacity-65">2–10p</span>
              </button>
            </div>

            {!isSolo && (
              <div className="tile-well p-1 border border-vg-line grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => setMode("GUESS_AGENT")}
                  disabled={isSubmitting}
                  aria-pressed={mode === "GUESS_AGENT"}
                  className={cn(
                    "py-2 px-1.5 rounded-md text-[11px] font-display font-extrabold transition cursor-pointer flex flex-col items-center justify-center gap-0.5 leading-tight",
                    mode === "GUESS_AGENT"
                      ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-line"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <span>Guess Agent</span>
                  <span className="font-mono text-[9px] opacity-65">1v1</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("THIRD_WHEEL")}
                  disabled={isSubmitting}
                  aria-pressed={mode === "THIRD_WHEEL"}
                  className={cn(
                    "py-2 px-1.5 rounded-md text-[11px] font-display font-extrabold transition cursor-pointer flex flex-col items-center justify-center gap-0.5 leading-tight",
                    mode === "THIRD_WHEEL"
                      ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-brass/60"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    <span>3rd Wheel</span>
                    <span className="font-mono text-[8px] font-black uppercase px-1 py-px rounded bg-vg-brass text-[#1D1E20]">
                      Beta
                    </span>
                  </span>
                  <span className="font-mono text-[9px] opacity-65">3p</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("CALLOUTS")}
                  disabled={isSubmitting}
                  aria-pressed={mode === "CALLOUTS"}
                  className={cn(
                    "py-2 px-1.5 rounded-md text-[11px] font-display font-extrabold transition cursor-pointer flex flex-col items-center justify-center gap-0.5 leading-tight",
                    mode === "CALLOUTS"
                      ? "bg-vg-surface text-vg-ink shadow-xs border border-vg-line"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <span>Callouts</span>
                  <span className="font-mono text-[9px] opacity-65">4–10p</span>
                </button>
              </div>
            )}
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
              <span>Join #{initialJoinParam.toUpperCase()}</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>{isSolo ? "Play Solo" : "Play"}</span>
            </>
          )}
        </button>
      </form>

      {!isInviteView && (
        showCodeInput ? (
          <form onSubmit={handleJoin} className="flex items-center gap-2">
            <input
              type="text"
              autoFocus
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
              className="token-btn-surface h-10 px-4 font-display text-xs font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer disabled:opacity-45"
            >
              <span>Join</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowCodeInput(true)}
            className="text-xs font-semibold text-vg-ink-muted hover:text-vg-ink transition cursor-pointer mx-auto"
          >
            Have a room code?
          </button>
        )
      )}
    </div>
  );
}
