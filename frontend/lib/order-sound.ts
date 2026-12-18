/* Seller "new order" sound. Browsers only allow audio after an explicit user
   gesture, so the preference starts disabled and enabling it plays a short
   confirmation tone. The preference is a local UI setting, not server data. */

const SOUND_KEY = "jam.seller.sound.v1";

let context: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!context) context = new Ctor();
  return context;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
  } catch {
    /* ignore storage failures */
  }
}

function tone(frequency: number, durationMs: number, delayMs = 0): void {
  const ctx = audioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const start = ctx.currentTime + delayMs / 1000;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationMs / 1000);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + durationMs / 1000 + 0.02);
}

/** Must be called from a click handler so the browser unlocks audio. */
export function enableSound(): boolean {
  const ctx = audioContext();
  if (!ctx) return false;
  setSoundEnabled(true);
  tone(880, 160);
  tone(1180, 200, 180);
  return true;
}

export function playNewOrderSound(): void {
  if (!isSoundEnabled()) return;
  tone(760, 140);
  tone(1020, 180, 160);
  tone(1020, 180, 380);
}
