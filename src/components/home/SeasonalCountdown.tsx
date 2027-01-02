"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { seasonalEvent } from "@/content/seasonal";
import { countdownText, daysUntil } from "@/lib/countdown";

const DaysContext = createContext(0);

const currentDays = () => daysUntil(seasonalEvent, new Date());

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * Shows its children only in season. The cached HTML may be some hours old, so
 * the browser corrects `initialDays` with the actual date.
 */
export function SeasonalGate({ initialDays, children }: { initialDays: number | null; children: ReactNode }) {
  const days = useSyncExternalStore(subscribe, currentDays, () => initialDays);
  return days === null ? null : <DaysContext value={days}>{children}</DaysContext>;
}

export function DaysLeft() {
  return countdownText(useContext(DaysContext));
}
