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
        <div className="bg-vg-surface/95 border border-vg-line rounded-sm p-5 sm:p-6 flex flex-col justify-between text-left space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-valorant text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2">
                <AtSign className="h-4 w-4 text-[#FF4655]" /> USERNAME
              </span>

              {isAnonymous ? (
                <span className="text-xs font-sans text-[#FF4655] bg-[#FF4655]/10 px-2 py-0.5 rounded-xs border border-[#FF4655]/30">
                  Guest
                </span>
              ) : usernameCooldownDays > 0 ? (
                <span className="text-xs font-sans text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-xs border border-amber-500/30 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {usernameCooldownDays}d cooldown
                </span>
              ) : (
                <span className="text-xs font-sans text-vg-mint bg-vg-mint-bg px-2 py-0.5 rounded-xs border border-vg-mint/30 flex items-center gap-1">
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
                className="pl-8 bg-vg-canvas border-vg-line text-vg-ink placeholder:text-vg-ink-muted font-mono text-sm h-11 focus:border-[#FF4655] disabled:opacity-45 disabled:cursor-not-allowed"
              />
              {usernameCooldownDays > 0 && (
                <Lock className="h-4 w-4 text-vg-ink-muted absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {usernameCooldownDays > 0 ? (
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/25 rounded-xs text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  Username modified recently. You can update it again in <strong>{usernameCooldownDays} days</strong>.
                </span>
              </div>
            ) : isAnonymous ? (
              <div className="p-2.5 bg-[#FF4655]/10 border border-[#FF4655]/25 rounded-xs text-xs text-[#FF4655] flex items-start gap-2">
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

        <div className="bg-vg-surface/95 border border-vg-line rounded-sm p-5 sm:p-6 flex flex-col justify-between text-left space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-valorant text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2">
                <User className="h-4 w-4 text-[#FF4655]" /> DISPLAY NAME
              </span>

              {nameCooldownDays > 0 ? (
                <span className="text-xs font-sans text-amber-700 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-xs border border-amber-500/30 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {nameCooldownDays}d cooldown
                </span>
              ) : (
                <span className="text-xs font-sans text-vg-mint bg-vg-mint-bg px-2 py-0.5 rounded-xs border border-vg-mint/30 flex items-center gap-1">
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
                className="bg-vg-canvas border-vg-line text-vg-ink placeholder:text-vg-ink-muted font-sans text-sm h-11 focus:border-[#FF4655] disabled:opacity-45 disabled:cursor-not-allowed"
              />
              {nameCooldownDays > 0 && (
                <Lock className="h-4 w-4 text-vg-ink-muted absolute right-3 top-1/2 -translate-y-1/2" />
              )}
            </div>

            {nameCooldownDays > 0 ? (
              <div className="p-2.5 bg-amber-500/10 border border-amber-500/25 rounded-xs text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  Display name updated recently. You can change it again in <strong>{nameCooldownDays} days</strong>.
                </span>
              </div>
            ) : (
              <span className="text-xs text-vg-ink-muted font-sans block">
                Up to 24 characters.
              </span>
            )}
          </div>
        </div>
      </div>

      {onSave && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-vg-surface/90 border border-vg-line rounded-sm p-4">
          <span className="text-xs text-vg-ink-muted font-sans">
            Unsaved changes will apply immediately to your card.
          </span>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="w-full sm:w-auto py-2.5 px-6 bg-[#FF4655] hover:bg-[#ff5a67] text-white font-valorant text-xs uppercase tracking-wider rounded-sm transition cursor-pointer disabled:opacity-50 active:scale-98 flex items-center justify-center gap-2"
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
