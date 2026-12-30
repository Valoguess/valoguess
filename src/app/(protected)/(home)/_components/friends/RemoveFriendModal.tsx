"use client";

import Image from "next/image";
import { UserMinus } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Friend } from "@/types/friends";

interface RemoveFriendModalProps {
  friendToRemove: Friend | null;
  onClose: () => void;
  onConfirm: () => void;
  isRemoving: boolean;
}

export function RemoveFriendModal({
  friendToRemove,
  onClose,
  onConfirm,
  isRemoving,
}: RemoveFriendModalProps) {
  return (
    <Dialog
      open={Boolean(friendToRemove)}
      onOpenChange={(open) => {
        if (!open && !isRemoving) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="board-tray bg-vg-surface max-w-sm p-6 relative overflow-hidden"
      >
        <DialogTitle className="sr-only">Remove friend</DialogTitle>
        <div className="absolute top-0 left-0 right-0 h-1 bg-vg-accent" />

        <div className="flex flex-col items-center text-center space-y-4 pt-1">
          <div className="tile-well h-12 w-12 border border-vg-accent/40 flex items-center justify-center text-vg-accent">
            <UserMinus className="h-6 w-6" />
          </div>

          <h3 className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
            Remove Friend
          </h3>

          {friendToRemove && (
            <div className="tile-well w-full flex items-center gap-3 p-3 border border-vg-line">
              <div className="relative h-9 w-9 rounded-full overflow-hidden border border-vg-line shrink-0">
                <Image
                  src={friendToRemove.avatar}
                  alt={friendToRemove.name}
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-display font-bold text-sm text-vg-ink truncate">
                  {friendToRemove.name}
                </span>
                {friendToRemove.username && (
                  <span className="text-[11px] font-mono text-vg-accent truncate">
                    @{friendToRemove.username.replace(/^@/, "")}
                  </span>
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-vg-ink-muted leading-relaxed max-w-70 font-body">
            Are you sure you want to remove <span className="text-vg-ink font-semibold">{friendToRemove?.name}</span>? They will be removed from your friends list.
          </p>

          <div className="flex items-center gap-2.5 w-full pt-2">
            <button
              type="button"
              disabled={isRemoving}
              onClick={onClose}
              className="token-btn-surface flex-1 py-2.5 px-4 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isRemoving}
              onClick={onConfirm}
              className="token-btn-red flex-1 py-2.5 px-4 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {isRemoving ? (
                <span className="animate-pulse">Removing...</span>
              ) : (
                <>
                  <UserMinus className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
