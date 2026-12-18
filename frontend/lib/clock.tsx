"use client";

import { createContext, useContext, useEffect, useState } from "react";

/* One stable time snapshot per request. The server renders the tree with
   `initialNowMs`; the browser reuses that exact value for its first render, so
   SSR and hydration agree even across an opening/closing boundary. After mount
   the clock starts ticking, so labels stay current without a stale page. */

const NowContext = createContext<number | null>(null);

export function NowProvider({ initialNowMs, children }: { initialNowMs: number; children: React.ReactNode }) {
  const [nowMs, setNowMs] = useState(initialNowMs);

  useEffect(() => {
    let timer: number;
    function refresh() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = Date.now();
      setNowMs(now);
      timer = window.setTimeout(refresh, 60_000 - now % 60_000);
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return <NowContext.Provider value={nowMs}>{children}</NowContext.Provider>;
}

export function useNowMs(): number {
  return useContext(NowContext) ?? Date.now();
}
