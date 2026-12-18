/** Sprite selection is visual only; it never changes a building's game level. */
const SETS: Record<string, { name: string; max: number }> = {
  th: { name: "ruler-hall", max: 8 },
  vault: { name: "gold-vault", max: 8 },
  camp: { name: "trade-caravanserai", max: 8 },
  mine: { name: "turquoise-mine", max: 6 },
  tower: { name: "guard-tower", max: 8 },
  bazaar: { name: "partner-bazaar", max: 5 },
  fountain: { name: "garden-pool", max: 5 },
};

export function buildingArt(type: string, level: number): string {
  const set = SETS[type];
  if (!set) return `/jamplay/art-${type}.webp`;
  const safeLevel = Number.isFinite(level) ? Math.max(1, Math.min(set.max, Math.floor(level))) : 1;
  return `/jamplay/buildings/assets/buildings/${set.name}-levels/${set.name}-level-${String(safeLevel).padStart(2, "0")}.webp`;
}

export function siegeRuin(type: string): string {
  const name = SETS[type]?.name || "common";
  return `/jamplay/buildings/assets/combat/siege-ruins/${name}.webp`;
}
