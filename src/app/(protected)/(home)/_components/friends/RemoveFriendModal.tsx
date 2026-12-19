"use client";

import Image from "next/image";
import { UserMinus } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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
        className="bg-vg-surface border border-vg-line max-w-sm p-6 shadow-2xl backdrop-blur-xl rounded-sm relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-[#FF4655]" />

        <div className="flex flex-col items-center text-center space-y-4 pt-1">
          <div className="h-12 w-12 rounded-sm bg-[#FF4655]/10 border border-[#FF4655]/30 flex items-center justify-center text-[#FF4655]">
            <UserMinus className="h-6 w-6" />
          </div>

          <div className="space-y-1">
            <h3 className="font-valorant text-lg tracking-wider text-vg-ink">
              REMOVE FRIEND
            </h3>
          </div>

          {friendToRemove && (
            <div className="w-full flex items-center gap-3 p-3 bg-vg-canvas/70 border border-vg-line rounded-sm">
              <div className="relative h-9 w-9 rounded-full overflow-hidden border border-vg-line shrink-0">
                <Image
                  src={friendToRemove.avatar}
                  alt={friendToRemove.name}
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="font-display font-bold text-sm text-vg-ink uppercase tracking-wider truncate">
                  {friendToRemove.name}
                </span>
                {friendToRemove.username && (
                  <span className="text-[10px] font-mono text-[#FF4655] truncate">
                    @{friendToRemove.username.replace(/^@/, "")}
                  </span>
                )}
              </div>
            </div>
          )}

          <p className="text-xs text-vg-ink-muted leading-relaxed max-w-70 font-sans">
            Are you sure you want to remove <span className="text-vg-ink font-semibold">{friendToRemove?.name}</span>? They will be removed from your friends list.
          </p>

          <div className="flex items-center gap-2.5 w-full pt-2">
            <button
              type="button"
              disabled={isRemoving}
              onClick={onClose}
              className="flex-1 py-2.5 px-4 bg-vg-surface-alt hover:bg-vg-canvas border border-vg-line text-vg-ink-soft hover:text-vg-ink font-display text-xs font-bold uppercase tracking-wider rounded-sm transition cursor-pointer disabled:opacity-50 active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
            >
              CANCEL
            </button>

            <button
              type="button"
              disabled={isRemoving}
              onClick={onConfirm}
              className="flex-1 py-2.5 px-4 bg-[#FF4655] hover:bg-[#ff5a67] text-white font-display text-xs font-bold uppercase tracking-wider rounded-sm transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 active:scale-98 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
            >
              {isRemoving ? (
                <span className="animate-pulse">REMOVING...</span>
              ) : (
                <>
                  <UserMinus className="h-3.5 w-3.5" />
                  <span>REMOVE</span>
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
