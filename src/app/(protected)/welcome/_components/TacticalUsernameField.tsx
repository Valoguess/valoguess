"use client";

import { AtSign, Lock, Loader2, Check, X, RefreshCw } from "lucide-react";
import { UsernameStatus } from "@/consts";

interface TacticalUsernameFieldProps {
  isAnonymous: boolean;
  username: string;
  setUsername: (val: string) => void;
  usernameStatus: UsernameStatus;
  statusMessage: string;
  suggestions: string[];
  onApplySuggestion: (sug: string) => void;
  onRandomize: () => void;
}

export function TacticalUsernameField({
  isAnonymous,
  username,
  setUsername,
  usernameStatus,
  statusMessage,
  suggestions,
  onApplySuggestion,
  onRandomize,
}: TacticalUsernameFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-vg-ink-soft flex items-center gap-1.5">
          <AtSign className="h-3.5 w-3.5 text-[#FF4655]" />
          Tactical Username
        </label>
        {isAnonymous ? (
          <span className="text-[11px] text-vg-ink-muted font-medium flex items-center gap-1">
            <Lock className="h-3 w-3 text-vg-ink-muted" /> Locked for Guests
          </span>
        ) : (
          <span className="text-[11px] text-[#FF4655] font-semibold">
            Unique Handle Required
          </span>
        )}
      </div>

      <div className="relative flex items-center">
        <span className="absolute left-3.5 text-vg-ink-muted font-mono text-sm select-none">
          @
        </span>
        <input
          type="text"
          value={username}
          onChange={(e) => {
            if (!isAnonymous) {
              setUsername(e.target.value.toLowerCase().replace(/\s+/g, "_"));
            }
          }}
          disabled={isAnonymous}
          readOnly={isAnonymous}
          placeholder={isAnonymous ? "guest_handle" : "e.g. shadow_reaper"}
          maxLength={16}
          className={`w-full h-12 border rounded-xl pl-8 pr-10 text-sm font-sans transition-colors placeholder:text-vg-ink-muted ${
            isAnonymous
              ? "bg-vg-surface-alt/70 border-vg-line text-vg-ink-muted cursor-not-allowed select-none opacity-80"
              : usernameStatus === "available"
                ? "bg-vg-canvas border-vg-mint/70 focus:border-vg-mint text-vg-ink"
                : usernameStatus === "taken" || usernameStatus === "invalid"
                  ? "bg-vg-canvas border-[#FF4655]/70 focus:border-[#FF4655] text-vg-ink"
                  : "bg-vg-canvas border-vg-line focus:border-[#FF4655] text-vg-ink"
          }`}
          required
        />

        <div className="absolute right-3.5 flex items-center">
          {isAnonymous ? (
            <Lock className="h-4 w-4 text-vg-ink-muted" />
          ) : (
            <>
              {usernameStatus === "checking" && (
                <Loader2 className="h-4 w-4 animate-spin text-vg-ink-muted" />
              )}
              {usernameStatus === "available" && (
                <div className="h-5 w-5 rounded-full bg-vg-mint-bg flex items-center justify-center">
                  <Check className="h-3.5 w-3.5 text-vg-mint stroke-[3]" />
                </div>
              )}
              {usernameStatus === "taken" && (
                <div className="h-5 w-5 rounded-full bg-[#FF4655]/20 flex items-center justify-center">
                  <X className="h-3.5 w-3.5 text-[#FF4655] stroke-[3]" />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {isAnonymous ? (
        <p className="text-[11px] text-vg-ink-muted mt-1.5 leading-relaxed">
          Guest accounts cannot change their tactical username. Sign in with
          Google to choose a custom handle.
        </p>
      ) : (
        <>
          {statusMessage && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <span
                className={`text-xs font-medium ${
                  usernameStatus === "available"
                    ? "text-vg-mint"
                    : usernameStatus === "taken" || usernameStatus === "invalid"
                      ? "text-[#FF4655]"
                      : "text-vg-ink-muted"
                }`}
              >
                {statusMessage}
              </span>
            </div>
          )}

          {usernameStatus === "taken" && suggestions.length > 0 && (
            <div className="mt-2.5 p-2.5 rounded-lg bg-[#FF4655]/10 border border-[#FF4655]/25 text-xs">
              <span className="text-vg-ink-soft font-medium block mb-1.5">
                Available alternatives:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => onApplySuggestion(sug)}
                    className="px-2.5 py-1 rounded bg-vg-surface hover:bg-[#FF4655]/15 border border-vg-line hover:border-[#FF4655]/40 text-vg-mint font-mono text-[11px] transition cursor-pointer"
                  >
                    @{sug}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mt-2">
            <span className="text-[11px] text-vg-ink-muted">
              Letters, numbers, underscores and hyphens
            </span>
            <button
              type="button"
              onClick={onRandomize}
              className="flex items-center gap-1 text-[11px] font-medium text-[#FF4655] hover:text-vg-ink transition cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Suggest Handle</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
