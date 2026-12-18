import assert from "node:assert/strict";
import { test } from "node:test";
import { fitCanvas } from "../app/play/canvas-size.ts";

test("arena fits a portrait container without DPR changing CSS dimensions", () => {
  assert.deepEqual(fitCanvas(390, 600, 600, 900, 2), { width: 390, height: 585, pixelWidth: 780, pixelHeight: 1170 });
});
test("landscape containers constrain by height and cap DPR", () => {
  assert.deepEqual(fitCanvas(1000, 450, 600, 900, 3), { width: 300, height: 450, pixelWidth: 600, pixelHeight: 900 });
});
test("hidden containers do not create an invalid canvas", () => {
  assert.equal(fitCanvas(0, 600, 600, 900, 1), null);
});
