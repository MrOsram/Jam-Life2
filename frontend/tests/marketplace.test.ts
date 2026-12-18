import assert from "node:assert/strict";
import { test } from "node:test";

import { STORES, storeImage, openState } from "../lib/data.ts";
import { optionUnitPrice } from "../lib/marketplace.ts";
import { norm } from "../lib/format.ts";

test("option prices add to the product unit price", () => {
  assert.equal(optionUnitPrice(285000), 285000);
  assert.equal(optionUnitPrice(285000, [{ price: 0 }, { price: 30000 }]), 315000);
  assert.equal(optionUnitPrice(0, [{ price: 90000 }, { price: 25000 }]), 115000);
});

test("search normalization folds Persian forms and digits", () => {
  assert.equal(norm("كيك‌ي ۱۲۳"), "کیک ی 123");
  assert.equal(norm("٠١٢٣"), "0123");
});

test("store imagery never substitutes another business's photo", () => {
  const known = STORES.find((s) => s.id === "s1");
  assert.ok(known);
  assert.ok(storeImage(known)?.startsWith("/media/"));

  const unknown = { ...known, id: "unknown-store", coverImage: undefined };
  assert.equal(storeImage(unknown), null);
});

test('unsorted shifts, empty schedules and a mutated clock snapshot', () => {
  const store = { ...STORES[0], hours: [['22:00','02:00'],['09:00','13:00']] as [string,string][] };
  const d = new Date('2025-02-01T01:59:00+03:30');
  assert.equal(openState(store, d).open, true);
  d.setMinutes(d.getMinutes()+1);
  assert.deepEqual(openState(store, d), {open:false,opensAt:'09:00',tomorrow:false});
  assert.deepEqual(openState({...store,hours:[]},d), {open:false});
});
