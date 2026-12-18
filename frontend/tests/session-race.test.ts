import { test } from "node:test";
import assert from "node:assert/strict";
import { apiFetch, clearSession, readSession, writeSession } from "../lib/api.ts";

test("an in-flight refresh cannot restore a session after logout", async () => {
  const data = new Map<string, string>();
  Object.assign(globalThis, {
    window: { dispatchEvent: () => true },
    localStorage: { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value), removeItem: (key: string) => data.delete(key) },
  });
  let unblock!: (value: Response) => void;
  let started!: () => void;
  const refreshStarted = new Promise<void>((resolve) => { started = resolve; });
  const original = globalThis.fetch;
  globalThis.fetch = async (input) => {
    if (String(input).includes("/auth/refresh/")) {
      started();
      return new Promise<Response>((resolve) => { unblock = resolve; });
    }
    return new Response(JSON.stringify({ detail: "unauthorized" }), { status: 401 });
  };
  try {
    writeSession({ access: "old", refresh: "old-refresh" }, { id: 1 });
    const pending = apiFetch("/private/").catch(() => null);
    await refreshStarted;
    clearSession();
    unblock(new Response(JSON.stringify({ access: "refreshed" }), { status: 200 }));
    await pending;
    assert.equal(readSession(), null);
  } finally { globalThis.fetch = original; }
});

test("an old refresh cannot overwrite or clear a newer login", async () => {
  const data = new Map<string, string>();
  Object.assign(globalThis, {
    window: { dispatchEvent: () => true },
    localStorage: { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value), removeItem: (key: string) => data.delete(key) },
  });
  let unblock!: (value: Response) => void;
  let started!: () => void;
  const refreshStarted = new Promise<void>((resolve) => { started = resolve; });
  const original = globalThis.fetch;
  globalThis.fetch = async (input) => {
    if (String(input).includes("/auth/refresh/")) {
      started();
      return new Promise<Response>((resolve) => { unblock = resolve; });
    }
    return new Response(JSON.stringify({ detail: "unauthorized" }), { status: 401 });
  };
  try {
    writeSession({ access: "old", refresh: "old-refresh" }, { id: 1 });
    const pending = apiFetch("/private/").catch(() => null);
    await refreshStarted;
    writeSession({ access: "new", refresh: "new-refresh" }, { id: 2 });
    unblock(new Response(JSON.stringify({ access: "old-refreshed" }), { status: 200 }));
    await pending;
    assert.equal(readSession()?.tokens.access, "new");
    assert.equal(readSession()?.user?.id, 2);
  } finally { globalThis.fetch = original; }
});
