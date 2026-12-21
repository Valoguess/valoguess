"use client";

import { Input } from "@/components/ui/input";

interface AddFriendFormProps {
  friendInput: string;
  setFriendInput: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isAddingFriend?: boolean;
  currentUsername?: string;
}

export function AddFriendForm({
  friendInput,
  setFriendInput,
  onSubmit,
  isAddingFriend = false,
  currentUsername,
}: AddFriendFormProps) {
  const cleanUsername = currentUsername ? currentUsername.replace(/^@/, "") : "";

  return (
    <div className="p-3 border-t border-vg-line bg-vg-rail shrink-0">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] uppercase tracking-wider text-vg-ink-muted font-display font-bold block text-left">
          Add Friend
        </span>
        {cleanUsername && (
          <span className="text-xs font-mono text-vg-ink-muted cursor-text select-text">
            @{cleanUsername}
          </span>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <Input
          type="text"
          value={friendInput}
          onChange={(e) => setFriendInput(e.target.value)}
          placeholder="Username (e.g. NHero)"
          className="h-9 bg-vg-well border-vg-line text-xs font-body text-vg-ink placeholder:text-vg-ink-muted px-3 focus:border-vg-accent rounded-lg"
        />
        <button
          type="submit"
          disabled={!friendInput.trim() || isAddingFriend}
          className="token-btn-red h-9 px-3.5 font-display text-xs font-extrabold uppercase tracking-wider disabled:opacity-30 transition shrink-0 cursor-pointer flex items-center justify-center min-w-[54px] active:translate-y-0.5"
        >
          {isAddingFriend ? (
            <span className="inline-block animate-pulse">...</span>
          ) : (
            "Add"
          )}
        </button>
      </form>
    </div>
  );
}
