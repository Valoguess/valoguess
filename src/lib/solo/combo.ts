export function getEndlessComboMultiplier(combo: number): number {
  return 1 + Math.min(Math.max(0, combo - 1), 4) * 0.25;
}
