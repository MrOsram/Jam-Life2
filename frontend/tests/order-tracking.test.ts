import assert from "node:assert/strict";
import { test } from "node:test";

import {
  canCustomerCancel,
  etaText,
  isFailedStatus,
  pickupCode,
  progressPercent,
  stages,
  timelineEntries,
} from "../lib/order-tracking.ts";

test("tracking stages follow FLOW without a second state machine", () => {
  const delivery = stages("preparing", "delivery").map((stage) => [stage.status, stage.state]);
  assert.deepEqual(delivery, [
    ["placed", "done"],
    ["accepted", "done"],
    ["preparing", "current"],
    ["sent", "todo"],
    ["done", "todo"],
  ]);

  const pickup = stages("ready", "pickup").map((stage) => stage.status);
  assert.deepEqual(pickup, ["placed", "accepted", "preparing", "ready", "done"]);
});

test("a finished order marks every stage done", () => {
  assert.ok(stages("done", "delivery").every((stage) => stage.state === "done"));
  assert.equal(progressPercent("done", "delivery"), 100);
  assert.equal(progressPercent("placed", "delivery"), 0);
  assert.equal(progressPercent("preparing", "delivery"), 50);
});

test("failed statuses are outside the flow", () => {
  assert.equal(isFailedStatus("rejected"), true);
  assert.equal(isFailedStatus("refunded"), true);
  assert.equal(isFailedStatus("preparing"), false);
  assert.equal(progressPercent("canceled", "delivery"), 0);
});

test("pickup code is deterministic and four digits", () => {
  const first = pickupCode("JMABC123");
  assert.equal(first, pickupCode("JMABC123"));
  assert.match(first, /^\d{4}$/);
});

test("timeline de-duplicates repeated statuses and keeps backend order", () => {
  const entries = timelineEntries([
    { status: "placed", at: 1 },
    { status: "accepted", at: 2 },
    { status: "accepted", at: 3 },
    { status: "preparing", at: 4 },
  ]);
  assert.deepEqual(entries.map((entry) => entry.status), ["placed", "accepted", "preparing"]);
});

test("cancellation is only offered while the backend supports it", () => {
  assert.equal(canCustomerCancel("placed", true), true);
  assert.equal(canCustomerCancel("preparing", true), true);
  assert.equal(canCustomerCancel("sent", true), false);
  // The server has no customer cancellation endpoint yet.
  assert.equal(canCustomerCancel("placed", false), false);
});

test("eta text prefers the requested slot and never claims live tracking", () => {
  assert.equal(etaText({ status: "preparing", mode: "delivery" }), "در حال آماده‌سازی");
  assert.equal(etaText({ status: "placed", mode: "pickup" }), "پس از تأیید فروشگاه مشخص می‌شود");
  assert.equal(
    etaText({ status: "accepted", mode: "delivery", preferredTime: "امروز، ساعت ۲۰:۰۰" }),
    "زمان درخواستی: امروز، ساعت ۲۰:۰۰",
  );
  assert.equal(etaText({ status: "done", mode: "pickup" }), "تحویل شده");
});
