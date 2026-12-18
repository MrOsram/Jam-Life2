/** Fit the logical world in its container, independently of canvas backing pixels. */
export function fitCanvas(width: number, height: number, worldWidth: number, worldHeight: number, devicePixelRatio: number) {
  if (width <= 0 || height <= 0 || worldWidth <= 0 || worldHeight <= 0) return null;
  const scale = Math.min(width / worldWidth, height / worldHeight);
  const w = worldWidth * scale;
  const h = worldHeight * scale;
  const dpr = Math.max(1, Math.min(2, devicePixelRatio));
  return { width: w, height: h, pixelWidth: Math.max(1, Math.round(w * dpr)), pixelHeight: Math.max(1, Math.round(h * dpr)) };
}
