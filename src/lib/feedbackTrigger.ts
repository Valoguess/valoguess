const HAS_PLAYED_KEY = "vg_has_played_game";
const FEEDBACK_DONE_KEY = "vg_feedback_done";
export const GAME_COMPLETED_EVENT = "vg:game-completed";

export function markGameCompleted() {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(HAS_PLAYED_KEY) !== "1") {
      localStorage.setItem(HAS_PLAYED_KEY, "1");
    }
    window.dispatchEvent(new Event(GAME_COMPLETED_EVENT));
  } catch {
  }
}

export function hasCompletedGame(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(HAS_PLAYED_KEY) === "1";
  } catch {
    return false;
  }
}

export function isFeedbackDone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(FEEDBACK_DONE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markFeedbackDone() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(FEEDBACK_DONE_KEY, "1");
  } catch {
  }
}
