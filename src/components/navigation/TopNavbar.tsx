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
  MessageSquarePlus,
  Flame,
} from "lucide-react";
import { socket } from "@/socket";
import { useAuthStore } from "@/store/authStore";
import { useNickname } from "@/hooks/useNickname";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NotificationsBell } from "@/components/notifications/NotificationsPanel";
import { FeedbackNoteModal } from "@/components/feedback/FeedbackNoteModal";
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
  const user = useAuthStore((s) => s.user);
  const { updateNickname, isUpdating } = useNickname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isConnected, setIsConnected] = useState<boolean>(socket.connected);
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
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

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const isLobby = pathname === "/lobby" || pathname === "/";
  const isDaily = pathname.startsWith("/daily");
  const isHistory = pathname === "/history";
  const isLeaderboard = pathname === "/leaderboard";
  const isSettings = pathname === "/settings";

  const displayName = user?.name || savedUsername || "Agent";
  const closeMenu = () => setMobileMenuOpen(false);

  const openNicknameEditor = () => {
    setNicknameDraft(displayName);
    setIsNicknameOpen(true);
  };

  const handleSaveNickname = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeDisplayName(nicknameDraft);
    const ok = await updateNickname(cleaned);
    if (ok) {
      setIsNicknameOpen(false);
    }
  };

  return (
    <>
      <header className="relative z-30 w-full h-14 sm:h-16 bg-vg-rail border-b border-vg-line px-3 sm:px-6 flex items-center justify-between shrink-0 select-none text-vg-ink">
        <div className="flex items-center gap-6 lg:gap-10 h-full">
          <Link
            href="/lobby"
            className="flex items-center gap-2.5 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-md"
          >
            <div className="relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-md bg-vg-card-frame p-1 shadow-[0_2px_0_rgba(0,0,0,0.25)]">
              <Image
                src="/logo.svg"
                alt="ValoGuess Logo"
                fill
                className="object-contain p-0.5 transition-transform group-hover:scale-105"
                priority
              />
            </div>
            <div className="flex items-baseline font-display text-base sm:text-lg font-black tracking-tight leading-none">
              <span className="text-vg-ink">Valo</span>
              <span className="text-vg-accent">Guess</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center h-full gap-1">
            {[
              { href: "/lobby", label: "Play", active: isLobby },
              { href: "/daily", label: "Daily", active: isDaily },
              { href: "/history", label: "Career", active: isHistory },
              { href: "/leaderboard", label: "Leaderboard", active: isLeaderboard },
              { href: "/settings", label: "Settings", active: isSettings },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg font-body text-sm font-semibold transition-colors",
                  item.active
                    ? "bg-vg-surface-alt text-vg-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.2)]"
                    : "text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt/50",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-vg-ink-muted"
              title={isConnected ? "Connected to game server" : "Reconnecting to server"}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  isConnected ? "bg-vg-mint" : "bg-vg-brass animate-pulse",
                )}
              />
              <span>{isConnected ? "Online" : "Syncing"}</span>
            </div>

            {onOpenFriends && (
              <button
                type="button"
                onClick={onOpenFriends}
                className="relative h-9 px-3 flex items-center gap-1.5 rounded-lg border border-vg-line bg-vg-surface hover:bg-vg-surface-alt text-vg-ink font-body text-xs font-semibold transition cursor-pointer shadow-[0_1px_0_var(--vg-edge)]"
                title="Open friends & invites"
              >
                <Users className="h-3.5 w-3.5 text-vg-ink-muted" />
                <span className="hidden lg:inline">Friends</span>
                {friendRequestsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-vg-accent text-[#FAF7F0] text-[11px] font-bold leading-none">
                    {friendRequestsCount}
                  </span>
                )}
              </button>
            )}
          </div>

          <span
            className={cn(
              "hidden sm:inline-block md:hidden h-2.5 w-2.5 rounded-full mr-0.5",
              isConnected ? "bg-vg-mint" : "bg-vg-brass animate-pulse",
            )}
            title={isConnected ? "Connected" : "Reconnecting"}
          />

          <NotificationsBell />

          <ThemeToggle className="border border-vg-line bg-vg-surface md:border-transparent md:bg-transparent" />

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              className="h-9 w-9 flex items-center justify-center rounded-lg text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt border border-transparent hover:border-vg-line transition cursor-pointer"
              title="Send feedback"
              aria-label="Send feedback"
            >
              <MessageSquarePlus className="h-4 w-4" />
            </button>

            {onOpenHowToPlay && (
              <button
                type="button"
                onClick={onOpenHowToPlay}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt border border-transparent hover:border-vg-line transition cursor-pointer"
                title="How to Play"
                aria-label="How to play instructions"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={openNicknameEditor}
              className="flex items-center gap-2 h-9 px-2.5 rounded-lg border border-vg-line-strong bg-vg-surface hover:border-vg-accent text-vg-ink transition cursor-pointer shadow-[0_1px_0_var(--vg-edge)]"
              title="Edit nickname"
            >
              {user?.image && (
                <img
                  src={user.image}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 rounded-full object-cover shrink-0 border border-vg-line"
                />
              )}
              <span className="font-body font-semibold text-xs max-w-[130px] truncate">
                {displayName}
              </span>
              <Pencil className="h-3 w-3 text-vg-ink-muted" />
            </button>

            {onOpenLogout && (
              <button
                type="button"
                onClick={onOpenLogout}
                className="h-9 w-9 flex items-center justify-center rounded-lg text-vg-ink-muted hover:text-vg-accent hover:bg-vg-accent/10 transition cursor-pointer"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={openNicknameEditor}
            className="md:hidden h-9 px-2 sm:px-2.5 flex items-center gap-1.5 rounded-lg border border-vg-line bg-vg-surface text-xs font-semibold text-vg-ink max-w-[88px] sm:max-w-[120px]"
          >
            <span className="truncate">{displayName}</span>
            <Pencil className="h-3 w-3 shrink-0 text-vg-ink-muted" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden h-9 w-9 flex items-center justify-center rounded-lg border border-vg-line bg-vg-surface text-vg-ink cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-vg-accent" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/55"
            onClick={closeMenu}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-vg-surface border-l border-vg-line p-5 flex flex-col justify-between shadow-2xl z-50 select-none text-vg-ink"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-vg-line">
                <span className="font-display text-base font-black tracking-tight">
                  Valo<span className="text-vg-accent">Guess</span>
                </span>

                <button
                  type="button"
                  onClick={closeMenu}
                  className="p-1.5 rounded-lg text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-1.5">
                {[
                  { href: "/lobby", label: "Play", active: isLobby, icon: Play },
                  { href: "/daily", label: "Daily", active: isDaily, icon: Flame },
                  { href: "/history", label: "Career", active: isHistory, icon: Swords },
                  { href: "/leaderboard", label: "Leaderboard", active: isLeaderboard, icon: Trophy },
                  { href: "/settings", label: "Settings", active: isSettings, icon: SettingsIcon },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={item.active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-body text-sm font-semibold transition",
                        item.active
                          ? "bg-vg-accent text-[#FAF7F0]"
                          : "text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt",
                      )}
                    >
                      <Icon className={cn("h-4 w-4", item.active && item.href === "/lobby" && "fill-current")} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    setIsFeedbackOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-body text-sm font-semibold text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt transition cursor-pointer text-left"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                  <span>Send feedback</span>
                </button>

                {onOpenHowToPlay && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      onOpenHowToPlay();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-body text-sm font-semibold text-vg-ink-soft hover:text-vg-ink hover:bg-vg-surface-alt transition cursor-pointer text-left"
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>How to Play</span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-vg-line space-y-2">
              {onOpenFriends && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onOpenFriends();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-vg-line bg-vg-surface-alt text-vg-ink font-body text-xs font-semibold cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-vg-accent" />
                    <span>Friends &amp; Invites</span>
                  </div>
                  {friendRequestsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-vg-accent text-[#FAF7F0] text-xs font-bold">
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
                  className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-vg-accent/40 bg-vg-accent/10 text-vg-accent font-body text-xs font-semibold cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <Dialog open={isNicknameOpen} onOpenChange={setIsNicknameOpen}>
        <DialogContent className="board-tray text-vg-ink sm:max-w-sm w-[calc(100vw-2rem)] p-6 shadow-2xl">
          <DialogTitle className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
            Change nickname
          </DialogTitle>
          <p className="text-sm text-vg-ink-muted font-body mt-1">
            Shown on your character card in the lobby and during matches.
          </p>

          <form onSubmit={handleSaveNickname} className="mt-4 space-y-3">
            <input
              type="text"
              autoFocus
              maxLength={24}
              value={nicknameDraft}
              onChange={(e) => setNicknameDraft(e.target.value)}
              placeholder="Enter nickname..."
              className="w-full h-11 px-3.5 bg-vg-canvas border border-vg-line-strong focus:border-vg-accent rounded-lg text-sm font-medium text-vg-ink placeholder:text-vg-ink-muted outline-none"
            />
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsNicknameOpen(false)}
                className="flex-1 h-10 token-btn-surface font-body font-semibold text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating || sanitizeDisplayName(nicknameDraft).length < 1}
                className="flex-1 h-10 token-btn-red font-body font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45"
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
      <FeedbackNoteModal
        isOpen={isFeedbackOpen}
        onOpenChange={setIsFeedbackOpen}
      />
    </>
  );
}
