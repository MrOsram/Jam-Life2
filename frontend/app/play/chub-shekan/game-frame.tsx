"use client";

import { useEffect, useRef } from "react";

const keys = ["chopBest", "chopSound", "gameScores"] as const;
type Key = (typeof keys)[number];
const valid = (key: Key, value: unknown): value is string => {
  if (typeof value !== "string") return false;
  if (key === "chopSound") return value === "on" || value === "off";
  if (key === "chopBest") return /^\d{1,15}$/.test(value);
  if (value.length > 32768) return false;
  try { return Array.isArray(JSON.parse(value)); } catch { return false; }
};

export default function GameFrame() {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== "null") return;
      const data: unknown = event.data;
      if (!data || typeof data !== "object") return;
      const message = data as { type?: unknown; key?: unknown; value?: unknown };
      if (message.type === "jam-chop-storage-ready") {
        const values: Partial<Record<Key, string>> = {};
        try {
          for (const key of keys) {
            const value = localStorage.getItem(`jam.chop.v1.${key}`);
            if (valid(key, value)) values[key] = value;
          }
        } catch { /* Browser storage may be blocked; the game stays playable. */ }
        // The sandbox has an opaque origin. Only non-sensitive local game records are sent.
        frame.current?.contentWindow?.postMessage({ type: "jam-chop-storage-init", values }, "*");
      } else if (message.type === "jam-chop-storage-set" && typeof message.key === "string" && keys.includes(message.key as Key)) {
        const key = message.key as Key;
        if (!valid(key, message.value)) return;
        try { localStorage.setItem(`jam.chop.v1.${key}`, message.value); } catch { /* In-memory fallback. */ }
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  return <iframe ref={frame} className="chop-frame" src="/games/chub-shekan.html" title="بازی چوب‌شکن" sandbox="allow-scripts" />;
}
