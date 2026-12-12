/**
 * Links that play the liquid-glass kit's sweepPage (a ring of colour out of the pressed link) and
 * then open: the hero's store buttons and the download page's, as xinshou asked on 2026-12-12.
 * They stay real links (`<a href>`): a right click, a long press, a middle click, a click with a
 * modifier key and the keyboard all do what a link does, and only a plain primary click plays the
 * sweep. Where it cannot play (reduced motion, no WebGL, no View Transitions) the link opens by
 * itself; if the kit's code is late, the first frames are too slow, or anything fails, it opens at
 * once.
 *
 * Kept smooth on a phone (a 3x screen, no hover to get ready on):
 * - the kit's shaders and first picture of the page are made at idle once the page has loaded
 *   (`warmLinkSweep`, the kit's `warmSweep`), not in the frame the finger lifts;
 * - the kit draws at most 1.5 canvas pixels per CSS px here (it caps itself at 2): the pictures it
 *   bends and the wave are a little softer and 44 % fewer pixels than at 2;
 * - the phone's still picture over its frame is drawn at that scale too, and only when the phone is
 *   on the screen;
 * - when the press itself took too long or the first frames come slowly, the sweep is ended and the
 *   link opens at once: no stutter.
 */
import type { MouseEvent } from 'react';
import { PHONE_POSTER, type PhonePoster } from '@/components/phone/frame';
import { subscribe } from '@/lib/router';

/** The kit's sets (its docs, "Where it comes from, and its colours"): deep, vivid, light, pale. */
export const SUNSET = ['#ffc233', '#ff7a2f', '#ff3d6e', '#b45cff'] as const;
export const MONO = ['#f0f0f5', '#b9bcc8', '#f0f0f5', '#8f93a3'] as const;
export type SweepColors = readonly string[];

/**
 * How long the page leans in towards the link before the ring opens (ms). The kit's 1.5 s is a
 * wait for work the page asked for; nothing is waited on here.
 */
const GATHER_MS = 600;
/**
 * The link opens once the ring's front has left the screen: the kit gives the link back (`inert`
 * off) at that moment, about 2.1 s after the press. This is the latest it waits for that.
 */
const OPEN_LIMIT_MS = 3200;
/** Waiting longer than this for the sweep's code, the link opens without it. */
const LOAD_LIMIT_MS = 500;
/** Canvas pixels per CSS px the kit draws at, at most. */
const RENDER_SCALE = 1.5;
/** The phone's screen in the hero, in CSS px (frame.ts). */
const SCREEN = { width: 402, height: 874 };
/** Too slow to play: the press itself took this long (ms) ... */
const SLOW_START_MS = 250;
/** ... or one of the first frames took this long (ms) ... */
const SLOW_FRAME_MS = 120;
/** ... or the first frames came at under 30 a second (their median, ms). */
const SLOW_MEDIAN_MS = 34;
/** The frames watched: after the first two (the first pictures), this many. */
const WATCHED_FRAMES = 12;

/** The part of the kit's glass-sweep.ts used here (its own types live in the kit, which is type-checked on its own). */
interface SweepModule {
  sweepFrom: (control: Element, from?: 'top' | 'bottom' | 'left' | 'right' | 'center') => Record<string, unknown>;
  sweepPage: (
    options: {
      colors?: SweepColors | null;
      tune?: { gather?: number };
      work: Promise<unknown>;
      change: () => unknown;
    } & Record<string, unknown>
  ) => boolean;
  warmSweep: (control?: Element, from?: 'top' | 'bottom' | 'left' | 'right' | 'center') => () => void;
}
// Loaded on demand, as its own chunk: the sweep and its wave are most of the kit's code.
const loaders = import.meta.glob<SweepModule>('../components/liquid-glass/glass-sweep.ts');
let loading: Promise<SweepModule> | null = null;

function loadSweep(): Promise<SweepModule> {
  loading ??= Object.values(loaders)[0]();
  return loading;
}

let capped = false;

/**
 * Caps what the kit reads as the screen's pixel ratio in this document (the kit reads
 * `devicePixelRatio` as each of its pictures and canvases is made). Nothing else here reads it:
 * the phone mock is a document of its own.
 */
function capRenderScale(): void {
  if (capped) return;
  capped = true;
  try {
    for (let owner: object | null = window; owner; owner = Object.getPrototypeOf(owner)) {
      const getter = Object.getOwnPropertyDescriptor(owner, 'devicePixelRatio')?.get;
      if (!getter) continue;
      Object.defineProperty(window, 'devicePixelRatio', {
        configurable: true,
        get: () => Math.min((getter.call(window) as number) || 1, RENDER_SCALE),
      });
      return;
    }
  } catch {
    // A browser that will not have it replaced: the kit draws at its own scale.
  }
}

let webgl: boolean | null = null;

/**
 * Whether the sweep can play here, as the kit decides it (glass-sweep.ts, `canSweep`, and its
 * WebGL): checked before the click is taken from the link, so a browser that cannot play it opens
 * the link at once, as a plain link.
 */
function canSweep(): boolean {
  if (document.hidden || typeof document.startViewTransition !== 'function') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (webgl === null) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      webgl = gl !== null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}

/** The hero phone's own picture of its screen, when its frame is there, has loaded, and is on the screen. */
function phonePoster(): { frame: HTMLIFrameElement; draw: PhonePoster } | null {
  const frame = document.querySelector<HTMLIFrameElement>('iframe.td-phone-frame');
  if (!frame) return null;
  const box = frame.getBoundingClientRect();
  if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) return null;
  try {
    const draw = (frame.contentWindow as unknown as Partial<Record<typeof PHONE_POSTER, PhonePoster>> | null)?.[PHONE_POSTER];
    return typeof draw === 'function' ? { frame, draw } : null;
  } catch {
    return null;
  }
}

/**
 * Paints the phone's screen into a new canvas, at `ratio` canvas pixels per CSS px; it paints
 * again as images it lacked arrive, until `live()` is false.
 */
function posterCanvas(draw: PhonePoster, live: () => boolean, ratio: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(SCREEN.width * ratio);
  canvas.height = Math.round(SCREEN.height * ratio);
  const ctx = canvas.getContext('2d')!;
  const paint = () => {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, SCREEN.width, SCREEN.height);
    draw(ctx, () => {
      if (live()) paint();
    });
  };
  paint();
  return canvas;
}

/**
 * Lays a still picture of the phone over its frame and returns what takes it away. The sweep
 * pictures the page with the kit's dom-snapshot, which does not see into a frame: without it the
 * phone's screen is empty in the bent page and ahead of the ring.
 */
function coverPhone(): () => void {
  const phone = phonePoster();
  if (!phone) return () => {};
  let shown = true;
  const canvas = posterCanvas(phone.draw, () => shown, Math.min(RENDER_SCALE, window.devicePixelRatio || 1));
  canvas.className = 'td-phone-poster';
  canvas.setAttribute('aria-hidden', 'true');
  phone.frame.after(canvas);
  return () => {
    shown = false;
    canvas.remove();
  };
}

/** A poster warm-up is good for this long: the phone's screen changes little in it. */
const WARM_MS = 3000;
let warmedAt = -Infinity;

/**
 * Gets the sweep ready as the pointer or the focus reaches a link, where it can play: loads its
 * code, and has the phone draw its screen once (small, at most every few seconds), so that the
 * images in it are loaded when it is pressed.
 */
export function prefetchLinkSweep(): void {
  if (!canSweep()) return;
  void loadSweep().catch(() => {});
  const now = performance.now();
  if (now - warmedAt < WARM_MS) return;
  warmedAt = now;
  const phone = phonePoster();
  if (!phone) return;
  try {
    // Only a warm-up: it is never shown, and is not painted again. The images load whatever its size.
    posterCanvas(phone.draw, () => false, 0.25);
  } catch {
    // Nothing depends on it.
  }
}

/** Whether the kit has made its first-sweep work already (once is enough for the page's life). */
let warmed = false;
/** The latest link a page asked to warm for, and whether a warm-up is on its way. */
let warmTarget: Element | null = null;
let warming = false;

/**
 * Once the page is idle after it loads, makes ahead what the first sweep would otherwise make in
 * the frame the finger lifts (the kit's `warmSweep`: its shaders and a first picture of the page,
 * one step per idle period). A phone has no hover to do it on. `link` is a link that sweeps; a
 * page that comes later (the site moves between its pages without loading) asks again with its
 * own, and the warm-up uses whichever is still on the page.
 */
export function warmLinkSweep(link: Element | null): void {
  if (warmed || !link || typeof window === 'undefined') return;
  warmTarget = link;
  if (warming) return;
  warming = true;
  const start = () => {
    if (!canSweep()) {
      warming = false;
      return;
    }
    capRenderScale();
    loadSweep()
      .then(({ warmSweep }) => {
        warming = false;
        const target = warmTarget;
        if (warmed || !target?.isConnected) return;
        warmed = true;
        warmSweep(target, 'center');
      })
      .catch(() => {
        warming = false;
      });
  };
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(start, { timeout: 3000 });
  else window.setTimeout(start, 1200);
}

/** The link a press is on its way to, while its sweep plays: one at a time, across every link that sweeps. */
let pending: { cancel: () => void } | null = null;

// Leaving the page (or its being put in the back-forward cache), or the site moving to another of
// its pages (Back, a link of its own), drops a sweep still playing: the link must not open later.
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => pending?.cancel());
  subscribe(() => pending?.cancel());
}

/**
 * Ends a turn the kit is playing: a key ends it at once (the kit's own rule, so a visitor can get
 * to the page under it); this one is no key anyone pressed.
 */
function endTurn(): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Unidentified' }));
}

/**
 * Watches the first frames of a sweep and calls `tooSlow` if they come too slowly to look smooth.
 * Returns what stops watching.
 */
function watchFrames(tooSlow: () => void): () => void {
  let raf = 0;
  let last = 0;
  let seen = 0;
  const frames: number[] = [];
  const tick = (now: number) => {
    if (last) {
      seen += 1;
      // The first two frames take the pictures the sweep starts from: they are allowed to be long.
      if (seen > 2) frames.push(now - last);
    }
    last = now;
    const slowFrame = frames.some((ms) => ms > SLOW_FRAME_MS);
    if (slowFrame || frames.length >= WATCHED_FRAMES) {
      const median = [...frames].sort((a, b) => a - b)[frames.length >> 1] ?? 0;
      if (slowFrame || median > SLOW_MEDIAN_MS) tooSlow();
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/**
 * The click handler of a link that sweeps in `colors`. A plain primary click (with a pointer)
 * plays the sweep and then follows the link; anything else is left to the link.
 */
export function onSweepLinkClick(event: MouseEvent<HTMLAnchorElement>, colors: SweepColors): void {
  // A middle click or a click with a modifier key opens a new tab or window, as a link does.
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.currentTarget;
  // `detail` is 0 for a click from the keyboard (Enter): that opens the link as it is, in place of
  // any sweep still playing.
  if (event.detail === 0) {
    pending?.cancel();
    return;
  }
  if (pending) {
    // A link is already opening: a second press, on any link that sweeps, does nothing more.
    event.preventDefault();
    return;
  }
  if (!link.href || (link.target && link.target !== '_self') || !canSweep()) return;
  event.preventDefault();
  const href = link.href;
  capRenderScale();

  let uncover = () => {};
  let watcher: MutationObserver | null = null;
  let stopFrames = () => {};
  const timers: number[] = [];
  const finish = () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    watcher?.disconnect();
    stopFrames();
    uncover();
    pending = null;
  };
  const current = {
    cancel: finish,
    open: () => {
      if (pending !== current) return;
      finish();
      // (The link has gone with its page: what it led to is no longer asked for.)
      if (link.isConnected) window.location.assign(href);
    },
  };
  pending = current;
  timers.push(window.setTimeout(current.open, LOAD_LIMIT_MS));

  loadSweep()
    .then(({ sweepPage, sweepFrom }) => {
      if (pending !== current) return;
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.length = 0;
      const startedAt = performance.now();
      uncover = coverPhone();
      const played = sweepPage({
        ...sweepFrom(link, 'center'),
        colors,
        tune: { gather: GATHER_MS },
        work: Promise.resolve(),
        // Another page: nothing of it can be behind the ring, so this page stays as it is.
        change: () => {},
      });
      if (!played) {
        current.open();
        return;
      }
      const giveUp = () => {
        endTurn();
        current.open();
      };
      // The press itself took long (the first pictures of a large page on a slow device): what follows would stutter.
      if (performance.now() - startedAt > SLOW_START_MS) {
        giveUp();
        return;
      }
      stopFrames = watchFrames(giveUp);
      // The kit makes the link inert as the turn begins and gives it back once the ring's front has
      // left the screen (or a press or a key has ended the turn): then the link opens.
      let held = link.inert;
      watcher = new MutationObserver(() => {
        if (link.inert) held = true;
        else if (held) current.open();
      });
      watcher.observe(link, { attributes: true, attributeFilter: ['inert'] });
      timers.push(window.setTimeout(current.open, OPEN_LIMIT_MS));
    })
    .catch(current.open);
}
