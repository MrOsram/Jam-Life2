"use client";

import { useMemo } from "react";
import { useNowMs } from "./clock";
import { openState, type OpenState, type Store } from "./data";

/** Shared clock snapshot (SSR-stable on the first render, then refreshed
    while the page stays open). */
export function useStoreClock(): Date {
  const nowMs = useNowMs();
  return useMemo(() => new Date(nowMs), [nowMs]);
}

/** Opening state for the current shared clock snapshot. */
export function useStoreOpenState(s: Store): OpenState {
  const now = useStoreClock();
  return useMemo(() => openState(s, now), [s, now]);
}
