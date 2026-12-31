import { createHmac } from "node:crypto";
import ENV from "@/env";
import { AGENT_ABILITIES_DATA } from "./abilitiesData";
import type { AgentAbilityEntry } from "./types";

const TOKEN_PATTERN = /^[a-f0-9]{24}$/;

export function getAbilityIconToken(
  abilityId: string,
  secret: string = ENV.BETTER_AUTH_SECRET,
): string {
  return createHmac("sha256", secret)
    .update(`ability-icon:${abilityId}`)
    .digest("hex")
    .slice(0, 24);
}

const cachedTokenMaps = new Map<string, Map<string, AgentAbilityEntry>>();

function getTokenMap(secret: string): Map<string, AgentAbilityEntry> {
  let map = cachedTokenMaps.get(secret);
  if (!map) {
    map = new Map();
    for (const entry of AGENT_ABILITIES_DATA) {
      map.set(getAbilityIconToken(entry.id, secret), entry);
    }
    cachedTokenMaps.set(secret, map);
  }
  return map;
}

export function resolveAbilityByIconToken(
  token: string,
  secret: string = ENV.BETTER_AUTH_SECRET,
): AgentAbilityEntry | null {
  if (!TOKEN_PATTERN.test(token)) {
    return null;
  }
  return getTokenMap(secret).get(token) ?? null;
}

export function getAbilityIconUrl(
  abilityId: string,
  secret: string = ENV.BETTER_AUTH_SECRET,
): string {
  return `/api/solo/ability-icon/${getAbilityIconToken(abilityId, secret)}`;
}
