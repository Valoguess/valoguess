"use client";

import React, { useState } from "react";
import {
  Drawer,
  DrawerContent,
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
      <DrawerContent className="bg-[#ECE8E1] border-r-2 border-[#0F1923] text-[#0F1923] sm:max-w-md w-full sm:w-[440px] [--drawer-bleed-background:#ECE8E1] flex flex-col h-full max-h-screen select-none">
        <div className="h-1.5 w-full bg-[#FF4655] shrink-0" />

        <div className="p-5 pb-3 border-b-2 border-[#0F1923]/12 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xs bg-[#0F1923] flex items-center justify-center text-[#FF4655]">
              <Hash className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-valorant text-base font-extrabold tracking-[0.1em] text-[#0F1923] uppercase">
                Party
              </h2>
              <p className="text-xs text-[#4F6070] font-body">
                Share a code or join your rival
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-1.5 rounded-xs border-2 border-[#0F1923]/15 bg-white hover:border-[#0F1923] text-[#0F1923] transition cursor-pointer"
            aria-label="Close party drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="border-2 border-[#0F1923]/15 bg-white p-4 rounded-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#FF4655]" />
                <span className="text-xs font-display font-bold uppercase tracking-wider text-[#0F1923]">
                  Party Code
                </span>
              </div>
              <span className="text-xs font-body text-[#4F6070]">
                Hidden by default
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 bg-[#ECE8E1] border border-[#0F1923]/20 rounded-xs py-2 px-3">
              <div className="font-mono font-bold text-sm tracking-[0.18em] text-[#0F1923] truncate flex items-center gap-2">
                {showPartyCode && party?.id ? (
                  <span className="text-[#FF4655]">
                    #{party.id.toUpperCase()}
                  </span>
                ) : isCreatingOrJoining && !party?.id ? (
                  <span className="flex items-center gap-1.5 text-[#FF4655] text-xs">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    CREATING...
                  </span>
                ) : (
                  <span className="text-[#4F6070] tracking-[0.25em]">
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
                    "p-2 rounded-xs border-2 transition flex items-center gap-1 cursor-pointer text-xs font-display font-bold",
                    showPartyCode
                      ? "bg-[#0F1923] border-[#0F1923] text-white"
                      : "bg-white border-[#0F1923]/20 text-[#0F1923] hover:border-[#0F1923]",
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
                    "px-2.5 py-2 rounded-xs border-2 font-display font-bold text-xs uppercase transition flex items-center gap-1 cursor-pointer",
                    copied
                      ? "bg-[#0D947A] border-[#0F1923] text-white"
                      : "bg-[#FF4655] border-[#0F1923] text-white hover:bg-[#e03847]",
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
                <Users className="h-3.5 w-3.5 text-[#0D947A]" />
                <span className="text-xs font-display font-bold uppercase tracking-wider text-[#324150]">
                  Players
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-[#0D947A] bg-[#0D947A]/10 border border-[#0D947A]/25 px-2 py-0.5 rounded-xs">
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
                      className="flex items-center justify-between p-3 bg-white border-2 border-[#0F1923]/15 rounded-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-[#0F1923] flex items-center justify-center font-valorant font-bold text-xs text-[#ECE8E1]">
                          {member.name?.slice(0, 2).toUpperCase() || "AG"}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-display font-bold text-sm text-[#0F1923]">
                            {member.name}{" "}
                            {isMe && (
                              <span className="text-[#4F6070] font-normal text-xs">
                                (You)
                              </span>
                            )}
                          </span>
                          <span className="text-xs font-body text-[#4F6070]">
                            {isLeader ? "Party Leader" : "Challenger"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isLeader && (
                          <span className="text-xs font-display font-bold px-2 py-0.5 bg-[#FF4655] text-white rounded-xs">
                            HOST
                          </span>
                        )}

                        {isHost && !isMe && onKickPlayer && (
                          <button
                            type="button"
                            onClick={() => onKickPlayer(member.id)}
                            className="p-1.5 rounded-xs border-2 border-[#0F1923]/15 bg-[#ECE8E1] hover:bg-[#FF4655] hover:border-[#0F1923] hover:text-white text-[#0F1923] transition cursor-pointer"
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
                <div className="flex items-center justify-between p-3 bg-white border-2 border-[#0F1923]/15 rounded-xs">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-[#0F1923] flex items-center justify-center font-valorant font-bold text-xs text-[#ECE8E1]">
                      {userName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-display font-bold text-sm text-[#0F1923]">
                        {userName}{" "}
                        <span className="text-[#4F6070] font-normal text-xs">
                          (You)
                        </span>
                      </span>
                      <span className="text-xs font-body text-[#4F6070]">
                        Party Leader
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-display font-bold px-2 py-0.5 bg-[#FF4655] text-white rounded-xs">
                    HOST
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
                  className="w-full flex items-center justify-between p-3 bg-white/70 border-2 border-dashed border-[#0F1923]/25 hover:border-[#FF4655] rounded-xs transition cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full border-2 border-dashed border-[#0F1923]/25 group-hover:border-[#FF4655] flex items-center justify-center text-[#4F6070] group-hover:text-[#FF4655] transition">
                      <UserPlus className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="font-display font-bold text-sm text-[#0F1923]">
                        Open Slot
                      </span>
                      <span className="text-xs font-body text-[#4F6070]">
                        Invite an online friend
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-display font-bold uppercase px-2.5 py-1 bg-[#ECE8E1] group-hover:bg-[#FF4655] text-[#0F1923] group-hover:text-white rounded-xs transition">
                    Invite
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
              className="w-full py-2.5 rounded-xs border-2 border-[#0F1923]/20 bg-white hover:bg-[#FF4655] hover:border-[#0F1923] text-[#0F1923] hover:text-white font-valorant font-bold text-xs tracking-widest uppercase transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Leave Party</span>
            </button>
          )}

          <div className="border-t-2 border-[#0F1923]/12 pt-5 space-y-2.5">
            <span className="text-xs font-display font-bold uppercase tracking-wider text-[#324150] block">
              Join With Party Code
            </span>

            <form onSubmit={handleJoinSubmit} className="flex gap-2">
              <input
                type="text"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                placeholder="Enter party code..."
                className="flex-1 h-10 bg-white border-2 border-[#0F1923]/20 px-3 rounded-xs font-mono font-bold text-xs text-[#0F1923] placeholder-[#8794A1] uppercase focus:outline-none focus:border-[#FF4655]"
              />
              <button
                type="submit"
                disabled={!joinCodeInput.trim() || isCreatingOrJoining}
                className="px-4 h-10 bg-[#0F1923] hover:bg-[#1B2733] text-white font-valorant font-bold text-xs uppercase tracking-wider rounded-xs transition cursor-pointer disabled:opacity-40"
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
