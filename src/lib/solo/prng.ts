export const SOLO_EPOCH_UTC = "2026-01-01";

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function isValidDateKey(value: string): boolean {
  if (!DATE_KEY_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

export function getPuzzleNumber(dateKey: string): number {
  const epochMs = new Date(`${SOLO_EPOCH_UTC}T00:00:00.000Z`).getTime();
  const targetMs = new Date(`${dateKey}T00:00:00.000Z`).getTime();
  const diffDays = Math.floor((targetMs - epochMs) / MS_PER_DAY);
  return Math.max(1, diffDays + 1);
}

export function getPreviousDateKey(dateKey: string): string {
  const prevMs = new Date(`${dateKey}T00:00:00.000Z`).getTime() - MS_PER_DAY;
  return new Date(prevMs).toISOString().slice(0, 10);
}

export function getNextResetIso(date: Date = new Date()): string {
  const next = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1),
  );
  return next.toISOString();
}

export function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(
  items: readonly T[],
  rng: () => number,
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = result[i]!;
    result[i] = result[j]!;
    result[j] = temp;
  }
  return result;
}
