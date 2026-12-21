"use server";

import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import ENV from "@/env";

export interface AdminPlayerRow {
  id: string;
  name: string;
  socketId: string | null;
  online: boolean;
  partyId: string | null;
  gameId: string | null;
  lastHeartbeatAt: number | null;
}

export interface AdminPartyRow {
  id: string;
  leaderId: string;
  memberCount: number;
  lastGameMode: string | null;
  members: Array<{ id: string; name: string }>;
}

export interface AdminGameRow {
  id: string;
  mode: string;
  status: string;
  hostId: string;
  playerCount: number;
  startedAt: number | null;
  turnNumber: number;
}

export interface AdminOverviewData {
  server: {
    connectedSockets: number;
    onlinePlayers: number;
    trackedPlayers: number;
    activeParties: number;
    activeGames: number;
    redisStatus: string;
    uptimeSec: number;
    rssMB: number;
    heapUsedMB: number;
    serverTime: number;
  };
  players: AdminPlayerRow[];
  parties: AdminPartyRow[];
  games: AdminGameRow[];
}

export async function getAdminOverviewAction(): Promise<{
  success: boolean;
  data?: AdminOverviewData;
  error?: string;
}> {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });

  if (!isAdminUser(session?.user)) {
    return { success: false, error: "Forbidden" };
  }

  const secret = ENV.ADMIN_SECRET;
  if (!secret || secret.length < 16) {
    return {
      success: false,
      error: "ADMIN_SECRET is not configured on the Next.js server",
    };
  }

  const baseUrl = ENV.NEXT_PUBLIC_SOCKET_SERVER_URL.replace(/\/+$/, "");

  try {
    const res = await fetch(`${baseUrl}/admin/overview`, {
      method: "GET",
      headers: {
        authorization: `Bearer ${secret}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      return {
        success: false,
        error: payload?.error || `Socket server returned ${res.status}`,
      };
    }

    const data = (await res.json()) as AdminOverviewData;
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to reach socket server",
    };
  }
}
