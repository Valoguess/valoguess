"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, X } from "lucide-react";

const POLL_INTERVAL_MS = 5 * 60 * 1000;
const FOCUS_THROTTLE_MS = 2 * 60 * 1000;

export function VersionWatcher() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const initialBuildIdRef = useRef<string | null>(null);
  const lastCheckedRef = useRef<number>(0);

  useEffect(() => {
    let active = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const stopPolling = () => {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const checkVersion = async (isInitial = false) => {
      lastCheckedRef.current = Date.now();
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { buildId?: string };
        const buildId = typeof data?.buildId === "string" ? data.buildId : "";
        if (!buildId || buildId === "dev") {
          stopPolling();
          return;
        }
        if (isInitial || !initialBuildIdRef.current) {
          initialBuildIdRef.current = buildId;
          return;
        }
        if (buildId !== initialBuildIdRef.current && active) {
          setUpdateAvailable(true);
          stopPolling();
        }
      } catch {
        return;
      }
    };

    void checkVersion(true);

    intervalId = setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkVersion(false);
      }
    }, POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        initialBuildIdRef.current &&
        Date.now() - lastCheckedRef.current >= FOCUS_THROTTLE_MS
      ) {
        void checkVersion(false);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  if (!updateAvailable || dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-xs board-tray p-3.5 border border-vg-line-strong flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="h-7 w-7 rounded-lg bg-vg-accent/15 border border-vg-accent/30 flex items-center justify-center shrink-0 mt-0.5">
            <RefreshCw className="h-3.5 w-3.5 text-vg-accent" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-black text-vg-ink leading-tight">
              Update available
            </p>
            <p className="text-xs text-vg-ink-muted mt-0.5 leading-snug">
              A new version of ValoGuess is ready.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss update notification"
          className="p-1 rounded-md text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt transition cursor-pointer shrink-0"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="flex-1 token-btn-red py-1.5 px-3 text-xs font-display font-extrabold uppercase tracking-wider cursor-pointer hover:brightness-105 transition"
        >
          Reload
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="token-btn-surface py-1.5 px-3 text-xs font-display font-bold cursor-pointer hover:brightness-105 transition"
        >
          Later
        </button>
      </div>
    </div>
  );
}
