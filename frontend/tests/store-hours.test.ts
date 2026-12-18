import assert from "node:assert/strict";
import { test } from "node:test";
import { availabilityLabel, openState, storeMinutes, type Store } from "../lib/data.ts";

/* Opening hours are evaluated in Asia/Tehran (+03:30), never in the server's
   or the visitor's local timezone. Fixed instants keep these tests independent
   of the machine running them. */
const tehran = (iso: string) => new Date(iso);

const bakery = { hours: [["06:00", "11:30"], ["16:30", "20:30"]] } as unknown as Store;
const overnight = { hours: [["12:00", "02:00"]] } as unknown as Store;
const supermarket = { hours: [["07:00", "24:00"]] } as unknown as Store;

test("stores use Tehran wall-clock minutes, not the runtime timezone", () => {
  assert.equal(storeMinutes(tehran("2026-11-21T19:45:00Z")), 23 * 60 + 15);
  assert.equal(storeMinutes(tehran("2026-11-21T00:00:00Z")), 3 * 60 + 30);
  assert.equal(storeMinutes(tehran("2026-11-21T20:30:00Z")), 0); // midnight Tehran
});

test("an open store reports open at its opening minute", () => {
  assert.equal(openState(bakery, tehran("2026-11-21T12:59:00Z")).open, false); // 16:29 Tehran
  assert.equal(openState(bakery, tehran("2026-11-21T13:00:00Z")).open, true); // 16:30 Tehran
});

test("a store is closed at its closing minute", () => {
  assert.equal(openState(bakery, tehran("2026-11-21T16:59:00Z")).open, true); // 20:29 Tehran
  assert.equal(openState(bakery, tehran("2026-11-21T17:00:00Z")).open, false); // 20:30 Tehran
});

test("a closed store advertises the next opening, or tomorrow", () => {
  const beforeOpening = openState(bakery, tehran("2026-11-21T12:00:00Z")); // 15:30 Tehran
  assert.deepEqual(beforeOpening, { open: false, opensAt: "16:30", tomorrow: false });
  const afterClosing = openState(bakery, tehran("2026-11-21T20:00:00Z")); // 23:30 Tehran
  assert.deepEqual(afterClosing, { open: false, opensAt: "06:00", tomorrow: true });
});

test("shifts crossing midnight stay open after 00:00 and close at the boundary", () => {
  assert.equal(openState(overnight, tehran("2026-11-21T21:30:00Z")).open, true); // 01:00 Tehran
  assert.equal(openState(overnight, tehran("2026-11-21T22:30:00Z")).open, false); // 02:00 Tehran
});

test("24:00 closing covers the last minute of the day", () => {
  assert.equal(openState(supermarket, tehran("2026-11-21T20:29:00Z")).open, true); // 23:59 Tehran
  assert.equal(openState(supermarket, tehran("2026-11-21T00:30:00Z")).open, false); // 04:00 Tehran
});

test("the same timestamp always renders the same availability label", () => {
  const at = tehran("2026-11-21T19:45:00Z"); // 23:15 Tehran
  const serverLabel = availabilityLabel(openState(bakery, at).open);
  const clientLabel = availabilityLabel(openState(bakery, new Date(at.getTime())).open);
  assert.equal(serverLabel, "امکان پیش‌سفارش");
  assert.equal(serverLabel, clientLabel);
});

test("availability labels are the exact Persian strings the UI expects", () => {
  assert.equal(availabilityLabel(true), "سفارش می‌پذیرد");
  assert.equal(availabilityLabel(false), "امکان پیش‌سفارش");
});
