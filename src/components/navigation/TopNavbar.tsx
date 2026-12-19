"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Swords,
  Trophy,
  HelpCircle,
  Settings as SettingsIcon,
  LogOut,
  Users,
  Menu,
  X,
  Play,
  Pencil,
  Check,
  Loader2,
} from "lucide-react";
import { socket } from "@/socket";
import { useAuthStore } from "@/store/authStore";
import { useNickname } from "@/hooks/useNickname";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface TopNavbarProps {
  savedUsername?: string;
  onOpenHowToPlay?: () => void;
  onOpenLogout?: () => void;
  onOpenFriends?: () => void;
  friendRequestsCount?: number;
}

export function TopNavbar({
  savedUsername,
  onOpenHowToPlay,
  onOpenLogout,
  onOpenFriends,
  friendRequestsCount = 0,
}: TopNavbarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { updateNickname, isUpdating } = useNickname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isConnected, setIsConnected] = useState<boolean>(socket.connected);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [nicknameDraft, setNicknameDraft] = useState("");

  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    setIsConnected(socket.connected);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const isLobby = pathname === "/lobby" || pathname === "/";
  const isHistory = pathname === "/history";
  const isLeaderboard = pathname === "/leaderboard";
  const isSettings = pathname === "/settings";

  const displayName = user?.name || savedUsername || "AGENT";
  const closeMenu = () => setMobileMenuOpen(false);

  const openNicknameEditor = () => {
    setNicknameDraft(displayName);
    setIsNicknameOpen(true);
  };

  const handleSaveNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateNickname(nicknameDraft);
    if (ok) {
      setIsNicknameOpen(false);
    }
  };

  return (
    <>
      <header className="relative z-30 w-full h-14 sm:h-16 bg-[#0F1923] border-b-2 border-[#0F1923] px-4 sm:px-6 flex items-center justify-between shrink-0 select-none text-[#ECE8E1]">
        <div className="flex items-center gap-6 lg:gap-10 h-full">
          <Link
            href="/lobby"
            className="flex items-center gap-2.5 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4655] rounded-xs"
          >
            <div className="relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center">
              <Image
                src="/logo.svg"
                alt="ValoGuess Logo"
                fill
                className="object-contain transition-transform group-hover:scale-105"
                priority
              />
            </div>
            <div className="flex items-baseline font-valorant text-base sm:text-lg font-extrabold tracking-wider leading-none">
              <span className="text-[#ECE8E1]">VALO</span>
              <span className="text-[#FF4655]">GUESS</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center h-full gap-1">
            {[
              { href: "/lobby", label: "PLAY", active: isLobby },
              { href: "/history", label: "CAREER", active: isHistory },
              { href: "/leaderboard", label: "RANKS", active: isLeaderboard },
              { href: "/settings", label: "SETTINGS", active: isSettings },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-4 h-full flex items-center font-display text-sm font-bold tracking-[0.14em] uppercase transition-colors",
                  item.active
                    ? "text-white"
                    : "text-[#ECE8E1]/65 hover:text-white",
                )}
              >
                <span>{item.label}</span>
                {item.active && (
                  <span className="absolute bottom-0 left-3 right-3 h-[3px] bg-[#FF4655]" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <div
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-xs border text-xs font-display font-bold uppercase tracking-wider",
              isConnected
                ? "border-[#3CF2C4]/35 bg-[#3CF2C4]/10 text-[#3CF2C4]"
                : "border-amber-400/40 bg-amber-400/10 text-amber-300",
            )}
            title={isConnected ? "Connected to game server" : "Reconnecting to server"}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isConnected ? "bg-[#3CF2C4]" : "bg-amber-400 animate-pulse",
              )}
            />
            <span>{isConnected ? "LIVE" : "SYNCING"}</span>
          </div>

          {onOpenFriends && (
            <button
              type="button"
              onClick={onOpenFriends}
              className="relative h-9 px-3 flex items-center gap-1.5 rounded-xs border border-[#ECE8E1]/15 bg-[#1B2733] hover:bg-[#223140] hover:border-[#ECE8E1]/30 text-[#ECE8E1]/85 hover:text-white font-display text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              title="Open friends & invites"
            >
              <Users className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">FRIENDS</span>
              {friendRequestsCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-xs bg-[#FF4655] text-white text-xs font-bold leading-none">
                  {friendRequestsCount}
                </span>
              )}
            </button>
          )}

          <ThemeToggle />

          {onOpenHowToPlay && (
            <button
              type="button"
              onClick={onOpenHowToPlay}
              className="h-9 w-9 flex items-center justify-center rounded-xs text-[#ECE8E1]/70 hover:text-white hover:bg-[#1B2733] border border-transparent hover:border-[#ECE8E1]/15 transition cursor-pointer"
              title="How to Play"
              aria-label="How to play instructions"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={openNicknameEditor}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] hover:border-[#FF4655] text-white transition cursor-pointer"
            title="Edit nickname"
          >
            <span className="font-display font-bold text-xs uppercase tracking-wider max-w-[130px] truncate">
              {displayName}
            </span>
            <Pencil className="h-3 w-3 text-[#ECE8E1]/60" />
          </button>

          {onOpenLogout && (
            <button
              type="button"
              onClick={onOpenLogout}
              className="h-9 w-9 flex items-center justify-center rounded-xs text-[#ECE8E1]/55 hover:text-[#FF4655] hover:bg-[#FF4655]/10 transition cursor-pointer"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          <span
            className={cn(
              "h-2.5 w-2.5 rounded-full",
              isConnected ? "bg-[#3CF2C4]" : "bg-amber-400 animate-pulse",
            )}
            title={isConnected ? "Connected" : "Reconnecting"}
          />

          <ThemeToggle className="border border-[#ECE8E1]/15 bg-[#1B2733]" />

          <button
            type="button"
            onClick={openNicknameEditor}
            className="h-9 px-2.5 flex items-center gap-1.5 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] text-xs font-display font-bold uppercase tracking-wider text-white max-w-[120px]"
          >
            <span className="truncate">{displayName}</span>
            <Pencil className="h-3 w-3 shrink-0 text-[#ECE8E1]/60" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="h-9 w-9 flex items-center justify-center rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] text-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-[#FF4655]" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-[#0F1923]/65"
            onClick={closeMenu}
          />

          <div className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-[#0F1923] border-l border-[#ECE8E1]/15 p-5 flex flex-col justify-between shadow-2xl z-50 select-none text-[#ECE8E1]">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#ECE8E1]/15">
                <div className="flex items-center gap-2">
                  <div className="relative w-6 h-6">
                    <Image src="/logo.svg" alt="logo" fill className="object-contain" />
                  </div>
                  <span className="font-valorant text-sm font-extrabold tracking-wider">
                    VALO<span className="text-[#FF4655]">GUESS</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={closeMenu}
                  className="p-1.5 rounded-xs text-[#ECE8E1]/70 hover:text-white hover:bg-[#1B2733] cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-1.5">
                <Link
                  href="/lobby"
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xs font-display text-sm font-bold tracking-wider uppercase transition",
                    isLobby
                      ? "bg-[#FF4655] text-white"
                      : "text-[#ECE8E1]/80 hover:text-white hover:bg-[#1B2733]",
                  )}
                >
                  <Play className={cn("h-4 w-4", isLobby && "fill-white")} />
                  <span>PLAY</span>
                </Link>

                <Link
                  href="/history"
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xs font-display text-sm font-bold tracking-wider uppercase transition",
                    isHistory
                      ? "bg-[#FF4655] text-white"
                      : "text-[#ECE8E1]/80 hover:text-white hover:bg-[#1B2733]",
                  )}
                >
                  <Swords className="h-4 w-4" />
                  <span>CAREER</span>
                </Link>

                <Link
                  href="/leaderboard"
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xs font-display text-sm font-bold tracking-wider uppercase transition",
                    isLeaderboard
                      ? "bg-[#FF4655] text-white"
                      : "text-[#ECE8E1]/80 hover:text-white hover:bg-[#1B2733]",
                  )}
                >
                  <Trophy className="h-4 w-4" />
                  <span>RANKS</span>
                </Link>

                <Link
                  href="/settings"
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xs font-display text-sm font-bold tracking-wider uppercase transition",
                    isSettings
                      ? "bg-[#FF4655] text-white"
                      : "text-[#ECE8E1]/80 hover:text-white hover:bg-[#1B2733]",
                  )}
                >
                  <SettingsIcon className="h-4 w-4" />
                  <span>SETTINGS</span>
                </Link>

                <ThemeToggle />

          {onOpenHowToPlay && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenHowToPlay();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xs font-display text-sm font-bold tracking-wider uppercase text-[#ECE8E1]/80 hover:text-white hover:bg-[#1B2733] transition cursor-pointer text-left"
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>HOW TO PLAY</span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#ECE8E1]/15 space-y-2">
              {onOpenFriends && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onOpenFriends();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] text-white font-display text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#FF4655]" />
                    <span>FRIENDS &amp; INVITES</span>
                  </div>
                  {friendRequestsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-xs bg-[#FF4655] text-white text-xs font-bold">
                      {friendRequestsCount}
                    </span>
                  )}
                </button>
              )}

              {onOpenLogout && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onOpenLogout();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xs border border-[#FF4655]/40 bg-[#FF4655]/15 text-[#FF4655] font-display text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>LOG OUT</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <Dialog open={isNicknameOpen} onOpenChange={setIsNicknameOpen}>
        <DialogContent className="bg-vg-canvas border-2 border-vg-line-strong text-vg-ink sm:max-w-sm w-[calc(100vw-2rem)] p-6 rounded-xs shadow-2xl">
          <DialogTitle className="font-valorant text-lg font-extrabold tracking-wider uppercase text-vg-ink">
            Change Nickname
          </DialogTitle>
          <p className="text-sm text-vg-ink-soft font-body mt-1">
            Shown to your opponent in the lobby and live match.
          </p>

          <form onSubmit={handleSaveNickname} className="mt-4 space-y-3">
            <input
              type="text"
              autoFocus
              maxLength={24}
              value={nicknameDraft}
              onChange={(e) => setNicknameDraft(e.target.value)}
              placeholder="Enter nickname..."
              className="w-full h-11 px-3.5 bg-vg-surface border-2 border-vg-line focus:border-[#FF4655] rounded-xs text-sm font-semibold text-vg-ink placeholder-vg-ink-muted outline-none"
            />
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsNicknameOpen(false)}
                className="flex-1 h-10 rounded-xs border-2 border-vg-line bg-vg-surface hover:bg-vg-surface-alt text-vg-ink font-display font-bold text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating || nicknameDraft.trim().length < 2}
                className="flex-1 h-10 rounded-xs bg-[#FF4655] hover:bg-[#e03847] text-white font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45"
              >
                {isUpdating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>Save</span>
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
