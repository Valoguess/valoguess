import type { Socket } from "socket.io-client";
import { ClientEvents } from "@/socket/events";

let serverTimeOffsetMs = 0;

export function serverNow(): number {
  return Date.now() + serverTimeOffsetMs;
}

export function getServerTimeOffset(): number {
  return serverTimeOffsetMs;
}

export function syncServerClock(socket: Socket): void {
  if (!socket.connected) return;
  const sentAt = Date.now();
  socket.emit(
    ClientEvents.TIME_SYNC,
    sentAt,
    (res?: { clientSentAt?: number; serverTime?: number }) => {
      if (!res || typeof res.serverTime !== "number") return;
      const receivedAt = Date.now();
      const rtt = Math.max(0, receivedAt - sentAt);
      const estimatedServerNow = res.serverTime + rtt / 2;
      serverTimeOffsetMs = estimatedServerNow - receivedAt;
    },
  );
}
