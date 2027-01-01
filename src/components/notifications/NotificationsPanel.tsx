"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  Loader2,
  Megaphone,
  Trophy,
  X,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import {
  deleteNotificationAction,
  getMyNotificationsAction,
  getUnreadNotificationCountAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  type NotificationItem,
} from "@/actions/notifications";
import { cn } from "@/lib/utils";
import { getSafeRedirectPath } from "@/lib/safeRedirect";
import { toast } from "sonner";

type FilterMode = "ALL" | "UNREAD";

function formatRelativeTime(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getSourceMeta(type: string) {
  switch (type) {
    case "LEADERBOARD":
      return {
        label: "Leaderboard",
        icon: Trophy,
        badgeClass: "bg-vg-brass/18 border-vg-brass/45 text-vg-brass",
        isBrand: false,
      };
    case "ANNOUNCEMENT":
      return {
        label: "Announcement",
        icon: Megaphone,
        badgeClass: "bg-vg-mint-bg border-vg-mint/35 text-vg-mint",
        isBrand: false,
      };
    case "SYSTEM":
      return {
        label: "System",
        icon: Bell,
        badgeClass: "bg-vg-defense-bg border-vg-defense/35 text-vg-defense",
        isBrand: false,
      };
    default:
      return {
        label: "ValoGuess",
        icon: Bell,
        badgeClass: "bg-vg-well border-vg-line text-vg-accent",
        isBrand: true,
      };
  }
}

export function NotificationsBell() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<FilterMode>("ALL");
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const lastUnreadFetchRef = useRef(0);

  const fetchUnreadCount = useCallback(
    async (force = false) => {
      if (!user?.id) {
        setUnreadCount(0);
        return;
      }
      const now = Date.now();
      if (!force && now - lastUnreadFetchRef.current < 15_000) {
        return;
      }
      lastUnreadFetchRef.current = now;
      const res = await getUnreadNotificationCountAction();
      if (res.success) {
        setUnreadCount(res.count);
      }
    },
    [user?.id],
  );

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const res = await getMyNotificationsAction(30);
      if (res.success) {
        setItems(res.items);
        setUnreadCount(res.unreadCount);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void fetchUnreadCount(true);
    const onFocus = () => {
      void fetchUnreadCount(false);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchUnreadCount]);

  useEffect(() => {
    if (!isOpen) return;
    void fetchNotifications();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, fetchNotifications]);

  if (!user?.id) return null;

  const visibleItems =
    filter === "UNREAD" ? items.filter((item) => !item.readAt) : items;
  const unreadItems = visibleItems.filter((item) => !item.readAt);
  const readItems = visibleItems.filter((item) => Boolean(item.readAt));
  const showSections =
    filter === "ALL" && unreadItems.length > 0 && readItems.length > 0;

  const handleMarkRead = async (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target || target.readAt) return;
    const nowIso = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, readAt: nowIso } : item)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
    const res = await markNotificationReadAction(id);
    if (!res.success) {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, readAt: null } : item)),
      );
      setUnreadCount((prev) => prev + 1);
      toast.error(res.error || "Could not mark notification read");
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    const prevItems = items;
    const prevCount = unreadCount;
    const nowIso = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) => (item.readAt ? item : { ...item, readAt: nowIso })),
    );
    setUnreadCount(0);
    const res = await markAllNotificationsReadAction();
    if (!res.success) {
      setItems(prevItems);
      setUnreadCount(prevCount);
      toast.error(res.error || "Could not mark all notifications read");
    }
  };

  const handleDelete = async (id: string) => {
    const prevItems = items;
    const prevCount = unreadCount;
    const target = items.find((item) => item.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (target && !target.readAt) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    const res = await deleteNotificationAction(id);
    if (!res.success) {
      setItems(prevItems);
      setUnreadCount(prevCount);
      toast.error(res.error || "Could not delete notification");
    }
  };

  const handleOpenItem = (item: NotificationItem) => {
    if (!item.readAt) {
      void handleMarkRead(item.id);
    }
    if (item.actionUrl && item.actionUrl.startsWith("/")) {
      const safePath = getSafeRedirectPath(item.actionUrl, "");
      if (safePath) {
        setIsOpen(false);
        router.push(safePath);
      }
    }
  };

  const renderCard = (item: NotificationItem) => {
    const meta = getSourceMeta(item.type);
    const Icon = meta.icon;
    const isUnread = !item.readAt;

    return (
      <motion.article
        key={item.id}
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => handleOpenItem(item)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if ((e.key === "Enter" || e.key === " ") && (item.actionUrl || isUnread)) {
            e.preventDefault();
            handleOpenItem(item);
          }
        }}
        tabIndex={item.actionUrl || isUnread ? 0 : undefined}
        className={cn(
          "card-standee p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
          isUnread && "border-vg-accent/55",
          (item.actionUrl || isUnread) && "cursor-pointer",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={cn(
                "h-6 w-6 rounded-md border flex items-center justify-center shrink-0 overflow-hidden",
                meta.badgeClass,
              )}
            >
              {meta.isBrand ? (
                <Image
                  src="/logo.webp"
                  alt=""
                  width={16}
                  height={16}
                  className="h-4 w-4 object-contain"
                />
              ) : (
                <Icon className="h-3.5 w-3.5" />
              )}
            </div>
            <span className="text-[11px] font-display font-extrabold uppercase tracking-wider text-vg-card-muted truncate">
              {meta.label}
            </span>
            {isUnread && (
              <span className="h-2 w-2 rounded-full bg-vg-accent shrink-0" />
            )}
          </div>

          <div
            className="flex items-center gap-1 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[10px] font-mono text-vg-card-muted tabular-nums mr-1">
              {formatRelativeTime(item.createdAt)}
            </span>
            {isUnread && (
              <button
                type="button"
                onClick={() => void handleMarkRead(item.id)}
                className="h-8 w-8 sm:h-7 sm:w-7 rounded-md flex items-center justify-center text-vg-card-muted hover:text-vg-mint hover:bg-vg-mint-bg transition cursor-pointer"
                title="Mark as read"
                aria-label="Mark as read"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleDelete(item.id)}
              className="h-8 w-8 sm:h-7 sm:w-7 rounded-md flex items-center justify-center text-vg-card-muted hover:text-vg-accent hover:bg-vg-accent/12 transition cursor-pointer"
              title="Dismiss notification"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <h3 className="font-display text-sm sm:text-[15px] font-black text-vg-card-ink leading-snug mt-2">
          {item.title}
        </h3>

        <p className="text-[13px] text-vg-card-muted leading-relaxed mt-1 break-words">
          {item.body}
        </p>

        {item.actionUrl && (
          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-vg-well border border-vg-line text-xs font-display font-bold text-vg-ink hover:border-vg-accent transition">
              <span>Open</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </motion.article>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "relative h-9 w-9 flex items-center justify-center rounded-lg border transition cursor-pointer shadow-[0_1px_0_var(--vg-edge)]",
          isOpen
            ? "border-vg-accent bg-vg-accent/12 text-vg-accent"
            : "border-vg-line bg-vg-surface hover:bg-vg-surface-alt text-vg-ink",
        )}
        title="Notifications"
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-vg-accent text-[#FAF7F0] text-[10px] font-mono font-bold flex items-center justify-center leading-none border border-vg-rail tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="notif-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setIsOpen(false)}
            />

            <motion.aside
              key="notif-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Notifications"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] h-dvh bg-vg-canvas sm:border-l border-vg-line-strong flex flex-col shadow-2xl text-vg-ink select-none"
            >
              <div className="h-[3px] w-full bg-vg-accent shrink-0" />

              <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-vg-rail border-b border-vg-line flex flex-col gap-3 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <h2 className="font-display text-lg font-black tracking-tight text-vg-ink">
                      Notifications
                    </h2>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-vg-accent text-[#FAF7F0] font-mono text-[10px] font-bold tabular-nums">
                        {unreadCount} new
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleMarkAllRead()}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-vg-line bg-vg-surface hover:bg-vg-surface-alt text-[11px] font-display font-bold text-vg-ink transition cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5 text-vg-mint" />
                        <span className="sm:hidden">Read all</span>
                        <span className="hidden sm:inline">Mark all read</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="token-btn-surface h-8 w-8 flex items-center justify-center cursor-pointer"
                      aria-label="Close notifications"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {items.length > 0 && (
                  <div className="inline-flex w-full p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
                    {(["ALL", "UNREAD"] as FilterMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFilter(mode)}
                        className={cn(
                          "flex-1 py-1.5 rounded-lg text-xs font-display font-bold transition cursor-pointer",
                          filter === mode
                            ? "bg-vg-ink text-vg-canvas"
                            : "text-vg-ink-muted hover:text-vg-ink",
                        )}
                      >
                        {mode === "ALL"
                          ? `All (${items.length})`
                          : `Unread (${unreadCount})`}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
                {isLoading && items.length === 0 ? (
                  <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-2.5 text-vg-ink-muted">
                    <Loader2 className="h-5 w-5 animate-spin text-vg-accent" />
                    <span className="text-xs font-medium">
                      Checking inbox…
                    </span>
                  </div>
                ) : visibleItems.length === 0 ? (
                  <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-6 gap-4">
                    <div className="card-standee h-16 w-16 flex items-center justify-center -rotate-3">
                      <Image
                        src="/logo.webp"
                        alt="ValoGuess"
                        width={32}
                        height={32}
                        className="h-8 w-8 object-contain"
                      />
                    </div>
                    <div>
                      <p className="font-display text-base font-black text-vg-ink">
                        {filter === "UNREAD"
                          ? "No unread messages"
                          : "All caught up"}
                      </p>
                      <p className="text-xs text-vg-ink-muted mt-1 max-w-[240px] leading-relaxed">
                        Messages from ValoGuess and milestone alerts will land right here.
                      </p>
                    </div>
                  </div>
                ) : showSections ? (
                  <>
                    <div className="space-y-2.5">
                      <span className="px-0.5 block font-display text-[11px] font-extrabold uppercase tracking-wider text-vg-accent">
                        New
                      </span>
                      <AnimatePresence initial={false}>
                        {unreadItems.map(renderCard)}
                      </AnimatePresence>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <span className="px-0.5 block font-display text-[11px] font-extrabold uppercase tracking-wider text-vg-ink-muted">
                        Earlier
                      </span>
                      <AnimatePresence initial={false}>
                        {readItems.map(renderCard)}
                      </AnimatePresence>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2.5">
                    <AnimatePresence initial={false}>
                      {visibleItems.map(renderCard)}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
