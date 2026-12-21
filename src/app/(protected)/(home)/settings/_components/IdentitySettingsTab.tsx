"use client";

import { AtSign, User, Clock, Check, Lock, Info, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ProfileAvatarUploadCard } from "./ProfileAvatarUploadCard";

interface IdentitySettingsTabProps {
  isAnonymous: boolean;
  username: string;
  setUsername: (val: string) => void;
  usernameCooldownDays: number;
  name: string;
  setName: (val: string) => void;
  nameCooldownDays: number;
  defaultIconPath: string;
  onSave?: () => void;
  isSaving?: boolean;
}

export function IdentitySettingsTab({
  isAnonymous,
  username,
  setUsername,
  usernameCooldownDays,
  name,
  setName,
  nameCooldownDays,
  defaultIconPath,
  onSave,
  isSaving = false,
}: IdentitySettingsTabProps) {
  return (
    <div className="space-y-6">
      <ProfileAvatarUploadCard
        isAnonymous={isAnonymous}
        defaultIconPath={defaultIconPath}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="board-tray p-5 sm:p-6 flex flex-col justify-between text-left space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
                <AtSign className="h-4 w-4 text-vg-accent" /> Username
              </span>

              {isAnonymous ? (
                <span className="text-[11px] font-display font-bold text-vg-accent bg-vg-accent/10 px-2.5 py-0.5 rounded-full border border-vg-accent/30">
                  Guest
                </span>
              ) : usernameCooldownDays > 0 ? (
                <span className="text-[11px] font-display font-bold text-[#1D1E20] bg-[#E5A93C] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {usernameCooldownDays}d cooldown
                </span>
              ) : (
                <span className="text-[11px] font-display font-bold text-vg-mint bg-vg-mint-bg px-2.5 py-0.5 rounded-full border border-vg-mint/30 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Available
                </span>
              )}
            </div>

            <p className="text-xs text-vg-ink-muted leading-relaxed font-sans">
              Your unique handle used for party invites and friend requests. Can be changed <span className="text-vg-ink font-semibold">once every 30 days</span>.
            </p>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-vg-ink-muted font-mono text-sm">
                @
              </span>
              <Input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                disabled={isAnonymous || usernameCooldownDays > 0}
                placeholder="username"
                className="pl-8 bg-vg-well border-vg-line text-vg-ink placeholder:text-vg-ink-muted font-mono text-sm h-11 focus:border-vg-accent disabled:opacity-45 disabled:cursor-not-allowed"
              />
              {usernameCooldownDays > 0 && (
                <Lock className="h-4 w-4 text-vg-ink-muted absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {usernameCooldownDays > 0 ? (
              <div className="p-2.5 bg-vg-brass/10 border border-vg-brass/30 rounded-md text-xs text-vg-ink flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-vg-brass" />
                <span>
                  Username modified recently. You can update it again in <strong>{usernameCooldownDays} days</strong>.
                </span>
              </div>
            ) : isAnonymous ? (
              <div className="p-2.5 bg-vg-accent/10 border border-vg-accent/25 rounded-md text-xs text-vg-accent flex items-start gap-2">
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Guest accounts cannot modify usernames. Link a Google account to unlock.</span>
              </div>
            ) : (
              <span className="text-xs text-vg-ink-muted font-mono block">
                Allowed: lowercase letters, numbers, and underscores (3-20 chars).
              </span>
            )}
          </div>
        </div>

        <div className="board-tray p-5 sm:p-6 flex flex-col justify-between text-left space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
                <User className="h-4 w-4 text-vg-accent" /> Display Name
              </span>

              {nameCooldownDays > 0 ? (
                <span className="text-[11px] font-display font-bold text-[#1D1E20] bg-[#E5A93C] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {nameCooldownDays}d cooldown
                </span>
              ) : (
                <span className="text-[11px] font-display font-bold text-vg-mint bg-vg-mint-bg px-2.5 py-0.5 rounded-full border border-vg-mint/30 flex items-center gap-1">
                  <Check className="h-3 w-3" /> Available
                </span>
              )}
            </div>

            <p className="text-xs text-vg-ink-muted leading-relaxed font-sans">
              The primary display name shown in match podiums and leaderboards. Can be changed <span className="text-vg-ink font-semibold">once every 30 days</span>.
            </p>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 24))}
                disabled={nameCooldownDays > 0}
                placeholder="Enter display name"
                className="bg-vg-well border-vg-line text-vg-ink placeholder:text-vg-ink-muted font-body text-sm h-11 focus:border-vg-accent disabled:opacity-45 disabled:cursor-not-allowed"
              />
              {nameCooldownDays > 0 && (
                <Lock className="h-4 w-4 text-vg-ink-muted absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {nameCooldownDays > 0 ? (
              <div className="p-2.5 bg-vg-brass/10 border border-vg-brass/30 rounded-md text-xs text-vg-ink flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-vg-brass" />
                <span>
                  Display name updated recently. You can change it again in <strong>{nameCooldownDays} days</strong>.
                </span>
              </div>
            ) : (
              <span className="text-xs text-vg-ink-muted font-body block">
                Up to 24 characters.
              </span>
            )}
          </div>
        </div>
      </div>

      {onSave && (
        <div className="board-tray flex flex-col sm:flex-row items-center justify-between gap-3 p-4">
          <span className="text-xs text-vg-ink-muted font-body">
            Unsaved changes will apply immediately to your card.
          </span>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="token-btn-red w-full sm:w-auto py-2.5 px-6 font-display font-extrabold text-xs uppercase tracking-wider transition hover:brightness-105 cursor-pointer disabled:opacity-50 active:translate-y-0.5 flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>SAVING...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>SAVE CHANGES</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
