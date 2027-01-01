"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Play, Shuffle } from "lucide-react";
import {
  signIn,
  updateUser as updateAuthUser,
  useSession,
} from "@/lib/auth-client";
import { updateUserProfile } from "@/actions/user";
import { PLAYER_BANNERS } from "@/consts/banners";
import { AgentPortrait } from "@/components/AgentPortrait";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";
import { cn } from "@/lib/utils";

interface SoloQuickPlayCardProps {
  targetHref: string;
  ctaLabel: string;
  secondaryTargetHref?: string;
  secondaryCtaLabel?: string;
  accent?: "red" | "brass" | "mint";
  className?: string;
}

const ACCENT_BTN_CLASS: Record<"red" | "brass" | "mint", string> = {
  red: "token-btn-red text-[#FAF7F0]",
  brass:
    "rounded-xl border border-[#B38126] bg-[#E5A93C] text-[#1D1E20] shadow-[0_3px_0_#9A6D1D]",
  mint:
    "rounded-xl border border-[#0E5940] bg-[#147555] text-[#FAF7F0] shadow-[0_3px_0_#0A4330]",
};

export function SoloQuickPlayCard({
  targetHref,
  ctaLabel,
  secondaryTargetHref,
  secondaryCtaLabel,
  accent = "red",
  className,
}: SoloQuickPlayCardProps) {
  const router = useRouter();
  const { data: session, refetch } = useSession();

  const [nickname, setNickname] = useState("");
  const [nicknameInitialized, setNicknameInitialized] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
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
  const signedInName = session?.user?.name;

  const cycleBanner = () => {
    setBannerIndex((idx) => (idx + 1) % PLAYER_BANNERS.length);
  };

  const launchTarget = async (destination: string) => {
    const currentUser = session?.user ?? null;
    if (currentUser) {
      router.push(destination);
      return;
    }

    const rawTrimmed = nickname.trim();
    const cleanedName = sanitizeDisplayName(nickname);
    if (rawTrimmed.length > 0 && cleanedName.length === 0) {
      setError("Display name contains unsupported invisible characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await signIn.anonymous();
      if (res?.error) {
        setError(
          res.error.message || "Could not start a guest session. Try again.",
        );
        setIsSubmitting(false);
        return;
      }

      if (cleanedName.length >= 1) {
        const nameRes = await updateAuthUser({ name: cleanedName });
        if (nameRes?.error) {
          setError(
            nameRes.error.message || "Could not update nickname. Try again.",
          );
          setIsSubmitting(false);
          return;
        }
      }

      await updateUserProfile({
        banner: selectedBanner.id,
        tagline: "New Player",
      }).catch(() => null);

      await refetch({ query: { disableCookieCache: true } });
      router.push(destination);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await launchTarget(targetHref);
  };

  if (session?.user) {
    return (
      <div
        className={cn(
          "board-tray p-3.5 sm:p-4 w-full max-w-xl flex flex-col gap-2.5",
          className,
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-vg-ink-muted">
          <span className="inline-flex items-center gap-2 font-semibold text-vg-ink-soft">
            <span className="h-2 w-2 rounded-full bg-vg-mint" />
            <span>Playing as {signedInName || "Guest"}</span>
          </span>
          <Link
            href="/solo"
            className="text-[11px] font-display font-bold text-vg-ink-muted hover:text-vg-ink transition"
          >
            All Solo Modes
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={targetHref}
            className={cn(
              "px-5 py-3 font-display text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:brightness-105 transition flex-1 min-w-[200px]",
              ACCENT_BTN_CLASS[accent],
            )}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          {secondaryTargetHref && secondaryCtaLabel ? (
            <Link
              href={secondaryTargetHref}
              className="px-4 py-3 rounded-xl border border-vg-line-strong bg-vg-surface hover:bg-vg-surface-alt font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink inline-flex items-center justify-center gap-1.5 transition"
            >
              <span>{secondaryCtaLabel}</span>
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "board-tray p-3.5 sm:p-4 w-full max-w-xl flex flex-col gap-3",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={cycleBanner}
          disabled={isSubmitting}
          title={`Card: ${selectedBanner.name} — click to switch`}
          aria-label={`Switch player card (current: ${selectedBanner.name})`}
          className="relative h-11 w-11 rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-card-border shadow-[0_2px_0_var(--vg-card-edge)] shrink-0 cursor-pointer group disabled:opacity-50"
        >
          <AgentPortrait
            src={selectedBanner.cardPath}
            alt={selectedBanner.name}
            className="object-cover object-top group-hover:scale-105 transition-transform"
          />
          <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded bg-vg-surface/90 border border-vg-line flex items-center justify-center">
            <Shuffle className="h-2 w-2 text-vg-ink" />
          </span>
        </button>

        <input
          type="text"
          aria-label="Your nickname (optional)"
          maxLength={16}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Your nickname (optional)"
          disabled={isSubmitting}
          className="flex-1 h-11 px-3.5 rounded-lg bg-vg-well border border-vg-line focus:border-vg-accent text-sm text-vg-ink placeholder:text-vg-ink-muted outline-none transition disabled:opacity-60"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "px-5 py-3 font-display text-sm font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 hover:brightness-105 transition cursor-pointer disabled:opacity-70 flex-1 min-w-[200px]",
            ACCENT_BTN_CLASS[accent],
          )}
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
          <span>{isSubmitting ? "Starting..." : ctaLabel}</span>
          {!isSubmitting ? <ArrowRight className="h-4 w-4" /> : null}
        </button>

        {secondaryTargetHref && secondaryCtaLabel ? (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void launchTarget(secondaryTargetHref)}
            className="px-4 py-3 rounded-xl border border-vg-line-strong bg-vg-surface hover:bg-vg-surface-alt font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-70"
          >
            <span>{secondaryCtaLabel}</span>
          </button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-semibold text-vg-accent">
          {error}
        </p>
      ) : (
        <p className="text-[11px] font-medium text-vg-ink-muted">
          Instant guest play · No sign-up required · Free in browser
        </p>
      )}
    </form>
  );
}
