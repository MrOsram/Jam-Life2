import test from "node:test";
import assert from "node:assert/strict";
import { parseMenu } from "../lib/menu-import";
import { distance } from "../lib/location";
import { apiStoreToStore } from "../lib/public-menu";
test("Persian menu text preserves prices and flags unmatched parts", () => {
  const r = parseMenu(
    "سه مدل قهوه داریم. اسپرسو ۱۲۰ هزار تومان، آمریکانو ۱۴۰ هزار تومان و لاته ۱۷۰ هزار تومان. لاته شیر و یک شات اسپرسو دارد.",
  );
  assert.deepEqual(
    r.drafts.map((d) => d.price_toman),
    [120000, 140000, 170000],
  );
  assert.ok(r.unresolved.length);
  assert.equal(r.drafts[2].description, "شیر و یک شات اسپرسو دارد");
});
test("reject missing units, duplicates, negative and excessive values", () => {
  assert.equal(
    parseMenu(
      "شیر 12، چای ۲۰٬۰۰۰ تومان، چای ۱۵ تومان، سیب -۵ تومان، خرما 9999999999 هزار تومان",
    ).drafts.length,
    1,
  );
});
test("distance in km", () => {
  assert.equal(distance([0, 0], [0, 0]), 0);
  assert.equal(Math.round(distance([0, 0], [0, 1])), 111);
});
test("production directory retains product identifiers and category", () => {
  const s = apiStoreToStore({
    id: 2,
    name: "test",
    slug: "t",
    description: "",
    logo: null,
    menu_slug: "m",
    menu_title: "m",
    delivery_fee_toman: 0,
    products_count: 1,
    categories: [],
    category: "home",
    catalog_items: [{ id: 3, name: "x", price: 120 }],
  });
  assert.equal(s.cat, "home");
  assert.equal(s.products[0].id, "api-p3");
});
