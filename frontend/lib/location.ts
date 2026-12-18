export type Point = [number, number];
export function distance([lat, lon]: Point, [a, b]: Point) {
  const r = Math.PI / 180;
  const h =
    Math.sin(((lat - a) * r) / 2) ** 2 +
    Math.cos(lat * r) * Math.cos(a * r) * Math.sin(((lon - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function mapProvider([lat, lon]: Point) {
  const bbox = [lon - 0.012, lat - 0.008, lon + 0.012, lat + 0.008].join(",");
  return {
    embed: `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`,
    route: `https://www.openstreetmap.org/directions?to=${lat},${lon}`,
  };
}
