import { useSyncExternalStore } from 'react';

/**
 * Whether the screen is moving under the glass that floats over it (the tab bar, a page's bar):
 * a list scrolling or pulled, pages sliding in a push or a swipe back. The kit pictures what
 * lies behind a still glass at most every 120 ms; glass that floats over moving content asks it
 * (`live`) to picture it again on every frame for as long as this is true.
 *
 * It also keeps the frame times of the motion, and chooses how finely the glass is drawn from
 * them (`glassTier`): a device that cannot keep up at full resolution draws coarser glass. The
 * rate stays the kit's `live` one (each frame the glass is drawn: 43 to 49 a second measured on
 * a 60 Hz screen, against about 8 without it), so it never falls under 30 a second: the kit has
 * no rate between `live` and its 120 ms, and a slower `live` would need a change to the kit.
 */

/** How long after the last movement the screen counts as still (ms). */
const SETTLE_MS = 180;

/**
 * The tiers, best first: the device pixel ratio the glass is drawn at (never more than the
 * screen's own). Degraded one step when the motion's frames take over DEGRADE_MS (their median),
 * recovered when they take under RECOVER_MS.
 */
export const GLASS_TIERS = [{ dpr: 2 }, { dpr: 1.5 }, { dpr: 1 }] as const;
/** A tier is too costly when the motion's frames average longer than this: under about 40 fps. */
const DEGRADE_MS = 25;
/**
 * And cheap enough to step back up when they average under this: close to a 60 Hz display's
 * 16.7 ms (a faster display's frames are shorter still).
 */
const RECOVER_MS = 18.5;
/** Frames judged together (their median), and the first frames of a motion left out (its start pays for setting the glass up). */
const WINDOW = 30;
const WARM_UP = 8;

let moving = false;
let lastAt = 0;
let timer = 0;
let tier = 0;
/** A tier pinned in development, or null. */
let pinned: number | null = null;
let frames: number[] = [];
let lastFrame = 0;
let seen = 0;
let raf = 0;
const listeners = new Set<() => void>();
/**
 * The browser's own `devicePixelRatio`, read through its getter each time: it changes with the
 * zoom and when the window moves to another display.
 */
const nativeRatio: () => number = (() => {
  if (typeof window === 'undefined') return () => 1;
  // Kept on the window, so that this module run again (hot reload) does not take its own override for it.
  const saved = Symbol.for('td.nativeDevicePixelRatio');
  const store = window as unknown as Record<symbol, (() => number) | undefined>;
  if (store[saved]) return store[saved];
  const fixed = window.devicePixelRatio || 1;
  let read: () => number = () => fixed;
  for (let owner: object | null = window; owner; owner = Object.getPrototypeOf(owner)) {
    const getter = Object.getOwnPropertyDescriptor(owner, 'devicePixelRatio')?.get;
    if (getter) {
      read = () => (getter.call(window) as number) || 1;
      break;
    }
  }
  store[saved] = read;
  return read;
})();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Device pixels the glass is drawn at: the tier's, never more than the screen's own. */
function applyTier() {
  const cap = GLASS_TIERS[tier].dpr;
  // The kit reads `devicePixelRatio` for its canvases on every frame it draws; this document only holds the phone.
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.min(nativeRatio(), cap) });
}

function judge() {
  if (frames.length < WINDOW) return;
  if (pinned !== null) {
    frames = [];
    return;
  }
  const median = [...frames].sort((a, b) => a - b)[frames.length >> 1];
  frames = [];
  const next = median > DEGRADE_MS ? Math.min(GLASS_TIERS.length - 1, tier + 1) : median < RECOVER_MS ? Math.max(0, tier - 1) : tier;
  if (next === tier) return;
  tier = next;
  applyTier();
  emit();
}

function sample(now: number) {
  if (lastFrame && ++seen > WARM_UP) frames.push(now - lastFrame);
  lastFrame = now;
  judge();
  raf = moving ? requestAnimationFrame(sample) : 0;
}

function rest() {
  const left = lastAt + SETTLE_MS - performance.now();
  if (left > 0) {
    timer = window.setTimeout(rest, left);
    return;
  }
  timer = 0;
  // The still glass under each live one pictures the page as it has come to rest (its last picture is
  // over 120 ms old by now, so the kit takes a new one), and the live glass goes two frames later.
  document.querySelectorAll('[data-td-floating]').forEach((host) => host.dispatchEvent(new Event('glass-measure')));
  const settledAt = lastAt;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (lastAt !== settledAt) return;
      moving = false;
      lastFrame = 0;
      seen = 0;
      emit();
    })
  );
}

/** Says the screen moved under the floating glass (a scroll, a pull, a page sliding). */
export function noteMotion() {
  lastAt = performance.now();
  if (!moving) {
    moving = true;
    if (!raf) raf = requestAnimationFrame(sample);
    emit();
  }
  if (!timer) timer = window.setTimeout(rest, SETTLE_MS);
}

/** True while the screen moves: floating glass pictures the page on every frame. */
export function useLiveGlass(): boolean {
  return useSyncExternalStore(subscribe, () => moving, () => false);
}

/** The current tier, for measuring. */
export function glassTier(): number {
  return tier;
}

if (typeof window !== 'undefined') applyTier();

// Development only: `__tdGlassTier(n)` pins a tier (and `__tdGlassTier()` lets it adapt again), to compare them.
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as unknown as { __tdGlassTier: (n?: number) => number }).__tdGlassTier = (n?: number) => {
    pinned = n === undefined ? null : Math.max(0, Math.min(GLASS_TIERS.length - 1, n));
    if (pinned !== null) tier = pinned;
    applyTier();
    emit();
    return tier;
  };
}
