import assert from "node:assert/strict";
import { test } from "node:test";

import {
  CHECKOUT_DRAFT_KEY,
  checkoutTotals,
  couponDiscountFor,
  emptyCheckoutValues,
  firstInvalidField,
  loadDraft,
  normalizePhone,
  saveDraft,
  validateCheckout,
} from "../lib/checkout.ts";

const values = (patch: Partial<ReturnType<typeof emptyCheckoutValues>> = {}) => ({
  ...emptyCheckoutValues(),
  ...patch,
});

test("checkout accepts Persian digits in the phone field", () => {
  assert.equal(normalizePhone("۰۹۱۲ ۳۴۵ ۶۷۸۹"), "09123456789");
  assert.deepEqual(validateCheckout(values({ name: "علی رضایی", phone: "۰۹۱۲۳۴۵۶۷۸۹" }), {
    requiresAddress: false,
    scheduledAvailable: false,
  }), {});
});

test("checkout reports field errors and orders them for focus", () => {
  const errors = validateCheckout(
    values({ name: "ا", phone: "123", when: "later", slot: "" }),
    { requiresAddress: true, scheduledAvailable: true },
  );
  assert.ok(errors.name);
  assert.ok(errors.phone);
  assert.ok(errors.address);
  assert.ok(errors.slot);
  assert.equal(firstInvalidField(errors), "name");

  const phoneOnly = validateCheckout(values({ name: "علی رضایی", phone: "12" }), {
    requiresAddress: false,
    scheduledAvailable: false,
  });
  assert.equal(firstInvalidField(phoneOnly), "phone");
});

test("demo totals never subtract the informational discount twice", () => {
  // 700,000 items already at discounted prices, 70,000 shown as the saving.
  const totals = checkoutTotals(700000, 70000, 23000, 0);
  assert.equal(totals.total, 723000);

  const withCoupon = checkoutTotals(700000, 70000, 23000, 60000);
  assert.equal(withCoupon.total, 663000);
});

test("server totals subtract the quote discount exactly once", () => {
  const totals = checkoutTotals(400000, 50000, 0, 0, false);
  assert.equal(totals.items, 400000);
  assert.equal(totals.itemDiscount, 50000);
  assert.equal(totals.total, 350000);
});

test("a coupon can never exceed the payable amount", () => {
  const totals = checkoutTotals(10000, 0, 0, 90000);
  assert.equal(totals.couponDiscount, 10000);
  assert.equal(totals.total, 0);
});

test("coupon percentages round to thousands and respect the cap", () => {
  assert.equal(couponDiscountFor(285000, { pct: 10, max: 60000 }), 29000);
  assert.equal(couponDiscountFor(2000000, { pct: 10, max: 60000 }), 60000);
  assert.equal(couponDiscountFor(285000, undefined), 0);
});

test("the session draft round-trips and ignores corrupt values", () => {
  const store = new Map<string, string>();
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  };

  saveDraft(values({ name: "سارا", phone: "09120000000", mode: "pickup", note: "بدون پیاز" }), storage);
  const restored = loadDraft(storage);
  assert.equal(restored?.name, "سارا");
  assert.equal(restored?.mode, "pickup");
  assert.equal(restored?.note, "بدون پیاز");

  store.set(CHECKOUT_DRAFT_KEY, "{broken");
  assert.equal(loadDraft(storage), null);
});
