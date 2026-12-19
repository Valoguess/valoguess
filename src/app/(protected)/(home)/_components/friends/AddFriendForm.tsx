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
    <div className="p-3 border-t border-vg-line bg-vg-canvas/70 shrink-0">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs uppercase tracking-widest text-vg-ink-muted font-display font-bold block text-left">
          ADD FRIEND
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
          className="h-8.5 bg-vg-surface border-vg-line text-xs font-display tracking-wider text-vg-ink placeholder:text-vg-ink-muted px-3 focus:border-[#FF4655] rounded-sm focus-visible:ring-1 focus-visible:ring-[#FF4655]"
        />
        <button
          type="submit"
          disabled={!friendInput.trim() || isAddingFriend}
          className="h-8.5 px-3.5 bg-[#FF4655] hover:bg-[#ff5a67] text-white font-display text-xs font-bold uppercase tracking-wider rounded-sm disabled:opacity-30 transition shrink-0 cursor-pointer flex items-center justify-center min-w-[52px] active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
        >
          {isAddingFriend ? (
            <span className="inline-block animate-pulse">...</span>
          ) : (
            "ADD"
          )}
        </button>
      </form>
    </div>
  );
}
