"use client";

import React, { useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Hash,
  Eye,
  EyeOff,
  Copy,
  Check,
  Users,
  UserX,
  LogOut,
  X,
  Shield,
  Loader2,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Party } from "@/types/party";

interface PartyDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  party: Party | null;
  isHost: boolean;
  myId?: string;
  userName?: string;
  onLeaveParty: () => void;
  onCreateParty: () => void;
  onJoinParty: (partyId: string) => void;
  onKickPlayer?: (playerId: string) => void;
  isCreatingOrJoining?: boolean;
  showPartyCode: boolean;
  onToggleRevealCode: () => void;
  handleCopyCode: () => void;
  copied: boolean;
  onOpenInviteDialog?: () => void;
}

export function PartyDrawer({
  isOpen,
  onOpenChange,
  party,
  isHost,
  myId,
  userName = "AGENT",
  onLeaveParty,
  onJoinParty,
  onKickPlayer,
  isCreatingOrJoining = false,
  showPartyCode,
  onToggleRevealCode,
  handleCopyCode,
  copied,
  onOpenInviteDialog,
}: PartyDrawerProps) {
  const [joinCodeInput, setJoinCodeInput] = useState("");

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCodeInput.trim().replace(/^#/, "").toLowerCase();
    if (!clean || isCreatingOrJoining) return;
    onJoinParty(clean);
    setJoinCodeInput("");
  };

  const members = party?.members ?? [];
  const hasMembers = members.length > 0;

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange} swipeDirection="left">
      <DrawerContent className="bg-vg-canvas border-r border-vg-line-strong text-vg-ink sm:max-w-md w-full sm:w-[440px] [--drawer-bleed-background:var(--vg-canvas)] flex flex-col h-full max-h-screen select-none">
        <DrawerTitle className="sr-only">Party</DrawerTitle>
        <div className="h-1 w-full bg-vg-accent shrink-0" />

        <div className="p-5 pb-3 border-b border-vg-line flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="tile-well h-9 w-9 border border-vg-line flex items-center justify-center text-vg-accent">
              <Hash className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold tracking-tight text-vg-ink">
                Party
              </h2>
              <p className="text-xs text-vg-ink-muted font-body">
                Share a code or join your rival
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="token-btn-surface p-1.5 transition hover:brightness-105 cursor-pointer"
            aria-label="Close party drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="board-tray p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-vg-accent" />
                <span className="text-xs font-display font-extrabold uppercase tracking-wider text-vg-ink">
                  Party Code
                </span>
              </div>
              <span className="text-xs font-body text-vg-ink-muted">
                Hidden by default
              </span>
            </div>

            <div className="tile-well flex items-center justify-between gap-3 border border-vg-line py-2 px-3">
              <div className="font-mono font-bold text-sm tracking-[0.18em] text-vg-ink truncate flex items-center gap-2">
                {showPartyCode && party?.id ? (
                  <span className="text-vg-accent">
                    #{party.id.toUpperCase()}
                  </span>
                ) : isCreatingOrJoining && !party?.id ? (
                  <span className="flex items-center gap-1.5 text-vg-accent text-xs">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    CREATING...
                  </span>
                ) : (
                  <span className="text-vg-ink-muted tracking-[0.25em]">
                    ••••••
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onToggleRevealCode}
                  disabled={isCreatingOrJoining}
                  className={cn(
                    "token-btn-surface p-2 transition flex items-center gap-1 cursor-pointer text-xs font-display font-bold",
                    isCreatingOrJoining && "opacity-50 cursor-not-allowed",
                  )}
                  title={showPartyCode ? "Hide code" : "Reveal code"}
                >
                  {showPartyCode ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  disabled={isCreatingOrJoining}
                  className={cn(
                    "px-2.5 py-2 font-display font-extrabold text-xs uppercase transition flex items-center gap-1 cursor-pointer rounded-lg",
                    copied
                      ? "bg-[#147555] text-[#FAF7F0] border border-[#147555]"
                      : "token-btn-red hover:brightness-105",
                    isCreatingOrJoining && "opacity-50 cursor-not-allowed",
                  )}
                  title="Copy Party Code"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-vg-mint" />
                <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-soft">
                  Players
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-vg-mint bg-vg-mint-bg border border-vg-mint/30 px-2 py-0.5 rounded-full">
                {members.length || 1}/2
              </span>
            </div>

            <div className="space-y-2">
              {hasMembers ? (
                members.map((member) => {
                  const isLeader = member.id === party?.leaderId;
                  const isMe = member.id === myId;

                  return (
                    <div
                      key={member.id}
                      className={cn(
                        "flex items-center justify-between p-3 bg-vg-surface border rounded-xl",
                        isMe ? "border-vg-accent ring-1 ring-vg-accent/40" : "border-vg-line"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-vg-well border border-vg-line flex items-center justify-center font-display font-bold text-xs text-vg-ink">
                          {member.name?.slice(0, 2).toUpperCase() || "AG"}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-display font-bold text-sm text-vg-ink">
                            {member.name}{" "}
                            {isMe && (
                              <span className="text-vg-accent font-extrabold text-xs">
                                (You)
                              </span>
                            )}
                          </span>
                          <span className="text-xs font-body text-vg-ink-muted">
                            {isLeader ? "Party Leader" : "Challenger"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isLeader && (
                          <span className="text-[10px] font-display font-extrabold px-2 py-0.5 bg-[#E5A93C] text-[#1D1E20] rounded-full uppercase">
                            Host
                          </span>
                        )}

                        {isHost && !isMe && onKickPlayer && (
                          <button
                            type="button"
                            onClick={() => onKickPlayer(member.id)}
                            className="p-1.5 rounded-md border border-vg-line bg-vg-surface-alt hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] text-vg-ink transition cursor-pointer"
                            title="Kick player"
                          >
                            <UserX className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex items-center justify-between p-3 bg-vg-surface border border-vg-accent ring-1 ring-vg-accent/40 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-vg-well border border-vg-line flex items-center justify-center font-display font-bold text-xs text-vg-ink">
                      {userName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-display font-bold text-sm text-vg-ink">
                        {userName}{" "}
                        <span className="text-vg-accent font-extrabold text-xs">
                          (You)
                        </span>
                      </span>
                      <span className="text-xs font-body text-vg-ink-muted">
                        Party Leader
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-display font-extrabold px-2 py-0.5 bg-[#E5A93C] text-[#1D1E20] rounded-full uppercase">
                    Host
                  </span>
                </div>
              )}

              {members.length < 2 && onOpenInviteDialog && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    onOpenInviteDialog();
                  }}
                  className="w-full flex items-center justify-between p-2.5 bg-vg-surface/50 border border-dashed border-vg-line hover:border-vg-line-strong rounded-xl transition cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full border border-dashed border-vg-line flex items-center justify-center text-vg-ink-muted group-hover:text-vg-ink transition">
                      <UserPlus className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-display font-semibold text-xs text-vg-ink-muted group-hover:text-vg-ink">
                      Or invite an online friend
                    </span>
                  </div>

                  <span className="text-[11px] font-display font-bold uppercase px-2 py-0.5 text-vg-ink-muted group-hover:text-vg-ink transition">
                    Friends
                  </span>
                </button>
              )}
            </div>
          </div>

          {party && (
            <button
              type="button"
              onClick={() => {
                onLeaveParty();
                onOpenChange(false);
              }}
              className="token-btn-surface w-full py-2.5 text-vg-accent border-vg-accent/40 hover:border-vg-accent font-display font-extrabold text-xs tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Leave Party</span>
            </button>
          )}

          <div className="border-t border-vg-line pt-5 space-y-2.5">
            <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-soft block">
              Join With Party Code
            </span>

            <form onSubmit={handleJoinSubmit} className="flex gap-2">
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                placeholder="Enter party code..."
                className="flex-1 h-10 bg-vg-well border border-vg-line px-3 rounded-lg font-mono font-bold text-xs text-vg-ink placeholder-vg-ink-muted uppercase focus:outline-none focus:border-vg-accent"
              />
              <button
                type="submit"
                disabled={!joinCodeInput.trim() || isCreatingOrJoining}
                className="token-btn-red px-4 h-10 font-display font-extrabold text-xs uppercase tracking-wider transition hover:brightness-105 cursor-pointer disabled:opacity-40"
              >
                Join
              </button>
            </form>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
