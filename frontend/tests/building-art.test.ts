import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { buildingArt, siegeRuin } from "../app/play/building-art.ts";

const root = new URL("../public", import.meta.url).pathname;
test("the starting level 1 hall uses level 1 artwork, not level 3", () => {
  assert.match(buildingArt("th", 1), /ruler-hall-level-01\.webp$/);
  assert.notEqual(buildingArt("th", 3), buildingArt("th", 1));
});
test("all known level artwork and ruins exist", () => {
  for (const [type, max] of Object.entries({ th: 8, vault: 8, camp: 8, mine: 6, tower: 8, bazaar: 5, fountain: 5 })) {
    for (let level = 1; level <= max; level++) assert.ok(existsSync(root + buildingArt(type, level)), `${type} ${level}`);
    assert.ok(existsSync(root + siegeRuin(type)), type);
  }
});
test("invalid levels are bounded and non-level assets retain their original fallback", () => {
  assert.equal(buildingArt("mine", 99), buildingArt("mine", 6));
  assert.equal(buildingArt("th", -2), buildingArt("th", 1));
  assert.equal(buildingArt("th", Number.NaN), buildingArt("th", 1));
  assert.equal(buildingArt("hero", 1), "/jamplay/art-hero.webp");
});

test("canvas artwork uses transparent bounds and preserves aspect ratio", async () => {
  const { drawBuildingSprite } = await import("../app/play/building-sprite.ts");
  const calls: number[][] = [];
  const ctx = { drawImage: (_image: unknown, ...args: number[]) => calls.push(args) } as unknown as CanvasRenderingContext2D;
  const picture = { naturalWidth: 384, naturalHeight: 384 } as HTMLImageElement;
  drawBuildingSprite(ctx, picture, buildingArt("th", 3), 0, 0, 100, 100);
  assert.deepEqual(calls[0].slice(0, 4), [51, 65, 282, 311]);
  assert.ok(calls[0][6] <= 100 && calls[0][7] <= 100);
});
