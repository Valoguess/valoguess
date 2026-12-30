"use client";

import { io } from "socket.io-client";
import ENV from "@/env";
import { token } from "@/lib/auth-client";

const getSocketServerURL = () => {
  const envUrl =
    process.env.NEXT_PUBLIC_SOCKET_SERVER_URL ||
    ENV?.NEXT_PUBLIC_SOCKET_SERVER_URL;
  if (envUrl) {
    return envUrl;
  }
  if (typeof window !== "undefined") {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (!isLocalhost) {
      return "https://socket.heyneerav.tech";
    }
  }
  return "http://localhost:5000";
};

let cachedToken: string | null = null;
let cachedTokenExpMs = 0;
const TOKEN_REFRESH_BUFFER_MS = 60_000;

function decodeJwtExpMs(jwt: string): number {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return 0;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const json = atob(padded);
    const payload = JSON.parse(json) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function clearCachedSocketToken() {
  cachedToken = null;
  cachedTokenExpMs = 0;
}

const socketServerURL = getSocketServerURL();

export const socket = io(socketServerURL, {
  autoConnect: false,
  transports: ["websocket", "polling"],

  auth: async (cb) => {
    try {
      if (cachedToken && Date.now() < cachedTokenExpMs - TOKEN_REFRESH_BUFFER_MS) {
        cb({ token: cachedToken });
        return;
      }

      const { data, error } = await token();
      if (error || !data?.token) {
        clearCachedSocketToken();
        cb({});
        return;
      }

      cachedToken = data.token;
      cachedTokenExpMs = decodeJwtExpMs(data.token) || Date.now() + 5 * 60_000;
      cb({ token: data.token });
    } catch {
      cb({});
    }
  },
});

let disconnectTimer: NodeJS.Timeout | null = null;

export function connectSocket() {
  if (disconnectTimer) {
    clearTimeout(disconnectTimer);
    disconnectTimer = null;
  }
  if (!socket.connected && !socket.active) {
    socket.connect();
  }
}

export function disconnectSocket(immediate = false) {
  if (immediate) {
    if (disconnectTimer) {
      clearTimeout(disconnectTimer);
      disconnectTimer = null;
    }
    socket.disconnect();
    return;
  }

  if (disconnectTimer) {
    clearTimeout(disconnectTimer);
  }
  disconnectTimer = setTimeout(() => {
    socket.disconnect();
    disconnectTimer = null;
  }, 1000);
}
