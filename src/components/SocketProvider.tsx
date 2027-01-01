"use client";

import React, { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { RefreshCw, WifiOff } from "lucide-react";
import { socket, connectSocket, disconnectSocket } from "@/socket";
import { syncServerClock } from "@/socket/clock";
import { ServerEvents } from "@/socket/events";
import { withAssetVersion } from "@/lib/assetUrl";
import {
  handlePartySync,
  handlePartyChatSync,
  handlePartyInviteSync,
  handleGameSync,
  handleSocketError,
  handleFriendsSync,
  handleFriendPresence,
  handleFriendRequest,
  handleFriendRequestAccepted,
  handleFriendRequestDeclined,
  handleOpponentDisconnected,
  sendHeartbeat,
} from "@/socket/handlers";

function SocketProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isInitialSyncDone, setIsInitialSyncDone] = useState(false);
  const [isSplashMounted, setIsSplashMounted] = useState(true);
  const [reconnectState, setReconnectState] = useState<
    null | "offline" | "restarting" | "reconnecting"
  >(null);
  const hasConnectedOnceRef = useRef(false);
  const routerRef = useRef(router);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    routerRef.current = router;
    pathnameRef.current = pathname;
  }, [router, pathname]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsInitialSyncDone(true);
    }, 900);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isInitialSyncDone) return;
    const timeout = setTimeout(() => {
      setIsSplashMounted(false);
    }, 220);

    return () => clearTimeout(timeout);
  }, [isInitialSyncDone]);

  useEffect(() => {
    const onPartySync = (data: any) => {
      handlePartySync(data);
      if (!pathnameRef.current.startsWith("/p/")) {
        setIsInitialSyncDone(true);
      }
    };

    const onFriendsSync = (data: any) => {
      handleFriendsSync(data);
      if (!pathnameRef.current.startsWith("/p/")) {
        setIsInitialSyncDone(true);
      }
    };

    const onGameSync = (data: any) => {
      handleGameSync(data, {
        pathname: pathnameRef.current,
        router: routerRef.current,
      });
      setIsInitialSyncDone(true);
    };

    const onError = (err: any) => {
      handleSocketError(err, { pathname: pathnameRef.current });
    };

    socket.on(ServerEvents.PARTY_SYNC, onPartySync);
    socket.on(ServerEvents.PARTY_CHAT_SYNC, handlePartyChatSync);
    socket.on(ServerEvents.PARTY_INVITE_SYNC, handlePartyInviteSync);
    socket.on(ServerEvents.GAME_SYNC, onGameSync);
    socket.on(ServerEvents.GAME_END, onGameSync);
    socket.on(ServerEvents.ERROR, onError);

    socket.on(ServerEvents.FRIENDS_SYNC, onFriendsSync);
    socket.on(ServerEvents.FRIEND_PRESENCE, handleFriendPresence);
    socket.on(ServerEvents.FRIEND_REQUEST, handleFriendRequest);
    socket.on(ServerEvents.FRIEND_REQUEST_ACCEPTED, handleFriendRequestAccepted);
    socket.on(ServerEvents.FRIEND_REQUEST_DECLINED, handleFriendRequestDeclined);
    socket.on(ServerEvents.OPPONENT_DISCONNECTED, handleOpponentDisconnected);

    const onServerRestarting = () => {
      setReconnectState("restarting");
    };

    const onDisconnect = (reason: string) => {
      if (!navigator.onLine) {
        setReconnectState("offline");
        return;
      }
      if (reason !== "io client disconnect" && hasConnectedOnceRef.current) {
        setReconnectState((prev) => prev ?? "reconnecting");
      }
    };

    const onConnect = () => {
      hasConnectedOnceRef.current = true;
      setReconnectState(null);
      syncServerClock(socket);
      sendHeartbeat();
    };

    const onConnectError = () => {
      if (!navigator.onLine) {
        setReconnectState("offline");
        return;
      }
      setReconnectState((prev) => prev ?? "reconnecting");
    };

    socket.on(ServerEvents.SERVER_RESTARTING, onServerRestarting);
    socket.on("disconnect", onDisconnect);
    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);

    if (!navigator.onLine) {
      setReconnectState("offline");
      setIsInitialSyncDone(true);
    } else {
      connectSocket();
      if (socket.connected) {
        hasConnectedOnceRef.current = true;
        syncServerClock(socket);
        sendHeartbeat();
      }
    }

    const heartbeatInterval = setInterval(() => {
      if (!navigator.onLine) return;
      sendHeartbeat();
    }, 30000);

    const clockSyncInterval = setInterval(() => {
      if (!navigator.onLine || document.visibilityState === "hidden") return;
      syncServerClock(socket);
    }, 5 * 60 * 1000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        connectSocket();
        syncServerClock(socket);
        sendHeartbeat();
      }
    };

    const handleWindowFocus = () => {
      if (!navigator.onLine) return;
      connectSocket();
      sendHeartbeat();
    };

    const handleOffline = () => {
      disconnectSocket(true);
      setReconnectState("offline");
    };

    const handleOnline = () => {
      setReconnectState((prev) => (prev === "offline" ? "reconnecting" : prev));
      connectSocket();
      sendHeartbeat();
    };

    const handleBeforeUnload = () => {
      disconnectSocket(true);
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      socket.off(ServerEvents.PARTY_SYNC, onPartySync);
      socket.off(ServerEvents.PARTY_CHAT_SYNC, handlePartyChatSync);
      socket.off(ServerEvents.PARTY_INVITE_SYNC, handlePartyInviteSync);
      socket.off(ServerEvents.GAME_SYNC, onGameSync);
      socket.off(ServerEvents.GAME_END, onGameSync);
      socket.off(ServerEvents.ERROR, onError);

      socket.off(ServerEvents.FRIENDS_SYNC, onFriendsSync);
      socket.off(ServerEvents.FRIEND_PRESENCE, handleFriendPresence);
      socket.off(ServerEvents.FRIEND_REQUEST, handleFriendRequest);
      socket.off(ServerEvents.FRIEND_REQUEST_ACCEPTED, handleFriendRequestAccepted);
      socket.off(ServerEvents.FRIEND_REQUEST_DECLINED, handleFriendRequestDeclined);
      socket.off(ServerEvents.OPPONENT_DISCONNECTED, handleOpponentDisconnected);
      socket.off(ServerEvents.SERVER_RESTARTING, onServerRestarting);
      socket.off("disconnect", onDisconnect);
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);

      clearInterval(heartbeatInterval);
      clearInterval(clockSyncInterval);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("beforeunload", handleBeforeUnload);

      disconnectSocket(false);
    };
  }, []);

  const splashContent = (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center w-12 h-12">
        <Image
          src={withAssetVersion("/logo.webp")}
          alt="ValoGuess"
          width={40}
          height={40}
          priority
          className="animate-pulse object-contain"
        />
      </div>
      <div className="flex flex-col items-center text-center space-y-1">
        <span className="font-valorant text-xs sm:text-sm font-extrabold text-vg-ink tracking-[0.25em] uppercase">
          Initializing ValoGuess
        </span>
        <span className="text-xs font-mono text-vg-ink-muted uppercase tracking-widest">
          Connecting to server...
        </span>
      </div>
    </div>
  );

  if (pathname.startsWith("/p/") && !isInitialSyncDone) {
    return (
      <main className="min-h-screen w-full bg-tabletop flex flex-col items-center justify-center text-vg-ink select-none font-body">
        {splashContent}
      </main>
    );
  }

  return (
    <>
      {children}
      {isSplashMounted && (
        <div
          aria-hidden={isInitialSyncDone}
          className={`fixed inset-0 z-[110] bg-tabletop flex flex-col items-center justify-center text-vg-ink select-none font-body transition-opacity duration-200 ${
            isInitialSyncDone ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          {splashContent}
        </div>
      )}
      {reconnectState && (
        <div
          className="fixed inset-0 z-[100] bg-vg-canvas/80 backdrop-blur-sm flex items-center justify-center p-4 select-none"
          role="status"
          aria-live="polite"
        >
          <div className="board-tray max-w-sm w-full p-6 flex flex-col items-center text-center gap-3">
            {reconnectState === "offline" ? (
              <WifiOff className="h-7 w-7 text-vg-accent" />
            ) : (
              <RefreshCw className="h-7 w-7 text-vg-accent animate-spin" />
            )}
            <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
              {reconnectState === "offline"
                ? "You're offline"
                : reconnectState === "restarting"
                  ? "Restarting game servers…"
                  : "Reconnecting to server…"}
            </h2>
            <p className="text-xs text-vg-ink-muted leading-relaxed">
              {reconnectState === "offline"
                ? "Waiting for your internet connection to come back…"
                : reconnectState === "restarting"
                  ? "A new update is rolling out. You'll be dropped right back into your match automatically."
                  : "Connection interrupted. Restoring your party and match state…"}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default SocketProvider;
