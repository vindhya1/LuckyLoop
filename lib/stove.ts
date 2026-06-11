import type { StoveState, StoveStatus } from "@/types/recommendation";

// A sensor reading older than this is treated as unknown rather than trusted.
const staleAfterMs = 15 * 60 * 1000;

const reminderByState: Record<StoveState, string> = {
  on: "🔥 The stove appears to be ON — turn it off before you leave.",
  off: "✅ The stove sensor reports everything is off.",
  unknown: "🔥 Before you leave: check that the stove is off."
};

let lastReportedState: StoveState = "unknown";
let lastReportedAt: number | null = null;

export function reportStoveState(state: StoveState): StoveStatus {
  lastReportedState = state;
  lastReportedAt = Date.now();

  return getStoveStatus();
}

export function getStoveStatus(): StoveStatus {
  const fresh = lastReportedAt !== null && Date.now() - lastReportedAt <= staleAfterMs;
  const state = fresh ? lastReportedState : "unknown";

  return {
    state,
    updatedAt: lastReportedAt === null ? null : new Date(lastReportedAt).toISOString(),
    reminder: reminderByState[state]
  };
}

export function resetStoveStatus(): void {
  lastReportedState = "unknown";
  lastReportedAt = null;
}
