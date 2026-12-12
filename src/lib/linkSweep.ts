/**
 * Links that play the liquid-glass kit's sweepPage (a ring of colour out of the pressed link) and
 * then open: the hero's store buttons and the download page's, as xinshou asked on 2026-12-12.
 * They stay real links (`<a href>`): a right click, a long press, a middle click, a click with a
 * modifier key and the keyboard all do what a link does, and only a plain primary click plays the
 * sweep. Where it cannot play (reduced motion, no WebGL, no View Transitions) the link opens by
 * itself; if the kit's code is late, the first frames are too slow, or anything fails, it opens at
 * once.
 *
 * Kept smooth on a phone (a 3x screen, a slow CPU, no hover to get ready on). Measured in Chrome as
 * a phone with its CPU slowed 4 and 6 times:
 * - the kit's first-sweep work (its shaders, and a picture of the page around the link, which
 *   decodes the page's images and sets its text once) is made at idle after the page has loaded,
 *   around each link as it comes on the screen (`warmLinkSweep`), not in the frame the finger lifts;
 * - the kit draws at most 1.5 canvas pixels per CSS px here (it caps itself at 2): the pictures it
 *   bends and the wave are a little softer and 44 % fewer pixels than at 2. On a touch screen it
 *   draws at 1: each picture of the page it paints, uploads, mipmaps and blurs in the frame the
 *   finger lifts and as the ring opens has 2.25 times fewer pixels again;
 * - the phone's still picture over its frame is painted ahead, at idle, whenever the phone has
 *   changed (`Poster`): the press only lays it over the frame;
 * - on a touch screen what moves by itself on the page (the phone's hint) is paused while the sweep
 *   plays (`holdAnimations`);
 * - the stylesheet the kit writes every frame of the ring is taken out of the page (`dropCut`):
 *   with the site's web fonts, its writes were most of each frame;
 * - on iOS the ring's view transition ends once the page has let go of its lean (`shortTurn` in
 *   `onSweepLinkClick`): WebKit took over 50 ms a frame of this page while it was up;
 * - when the press itself took too long or the first frames come slowly, the sweep is stopped (the
 *   kit's own way: its work fails) and the link opens at once, and later presses open their links
 *   at once: no stutter.
 * `?sweepfps` in the URL shows a readout of a press's frames (lib/sweepFps.ts).
 */
import type { MouseEvent } from 'react';
import { PHONE_POSTER, type PhonePoster } from '@/components/phone/frame';
import { subscribe } from '@/lib/router';
import { probeSweep, SWEEP_FPS } from '@/lib/sweepFps';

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
/** Canvas pixels per CSS px the kit draws at, at most: with a mouse, and on a touch screen. */
const RENDER_SCALE = 1.5;
const TOUCH_RENDER_SCALE = 1;
/**
 * On iOS (WebKit, whichever browser): how long the page takes to let go of its lean as the ring
 * leaves (the kit's `letGo`, 240 ms), and when, after the ring has begun, the link opens: about when
 * the ring's front leaves a phone's screen, where the kit would give the link back (ms).
 */
const IOS_LET_GO_MS = 160;
const IOS_RING_MS = 1100;
/** The warm-up waits for the page's images this long at most (ms). */
const LOAD_WAIT_MS = 8000;
/** The phone's picture is painted again, when the phone has changed, at most this often (ms). */
const POSTER_EVERY_MS = 500;
/** The phone's screen in the hero, in CSS px (frame.ts). */
const SCREEN = { width: 402, height: 874 };
/** Too slow to play: the press itself took this long (ms) ... */
const SLOW_START_MS = 250;
/** ... or one of the first frames took this long (ms) ... */
const SLOW_FRAME_MS = 120;
/** ... or the first frames came at under 30 a second (their median, ms). */
const SLOW_MEDIAN_MS = 34;
/** The frames watched: after the first two (the first pictures), this many ... */
const WATCHED_FRAMES = 12;
/** ... and no later than this before the page has leaned in for `GATHER_MS` (ms). */
const WATCH_MARGIN_MS = 120;

/** The part of the kit's glass-sweep.ts used here (its own types live in the kit, which is type-checked on its own). */
interface SweepModule {
  sweepFrom: (control: Element, from?: 'top' | 'bottom' | 'left' | 'right' | 'center') => Record<string, unknown>;
  sweepPage: (
    options: {
      colors?: SweepColors | null;
      tune?: { gather?: number; letGo?: number };
      work: Promise<unknown>;
      change: () => unknown;
    } & Record<string, unknown>
  ) => boolean;
  warmSweep: (control?: Element, from?: 'top' | 'bottom' | 'left' | 'right' | 'center') => () => void;
  /** The kit's own numbers; `look` is what crosses the screen, `wave` or `band`. */
  SWEEP: { look: string };
}
// Loaded on demand, as its own chunk: the sweep and its wave are most of the kit's code.
const loaders = import.meta.glob<SweepModule>('../components/liquid-glass/glass-sweep.ts');
let loading: Promise<SweepModule> | null = null;

function loadSweep(): Promise<SweepModule> {
  loading ??= Object.values(loaders)[0]().then((kit) => {
    // (`?sweeplook=band` on iOS: the kit's band, warmed and played in place of its wave.)
    if (sweepLook() === 'band' && onIOS()) kit.SWEEP.look = 'band';
    return kit;
  });
  return loading;
}

/**
 * Which of two lighter sweeps an iPhone is comparing, set by index.html from `?sweeplook=` (and
 * kept for the tab): `fonts`, the page in the system's fonts on WebKit for Apple devices, or
 * `band`, the kit's band in place of its wave on iOS. Either keeps the ring's view transition up
 * for the whole ring (no `shortTurn`). '' is today's sweep. A comparison switch, for a while.
 */
const sweepLook = (): string => document.documentElement.getAttribute('data-td-sweep-look') ?? '';

let touch: MediaQueryList | null = null;

/** A touch screen (a phone, a tablet): its sweep is drawn at a lower scale, and still around it. */
function onTouch(): boolean {
  touch ??= window.matchMedia('(pointer: coarse)');
  return touch.matches;
}

/** Canvas pixels per CSS px the kit draws at, at most, here and now. */
const renderScale = () => (onTouch() ? TOUCH_RENDER_SCALE : RENDER_SCALE);

let capped = false;
/** The screen's own pixel ratio, uncapped. */
let nativeRatio = () => window.devicePixelRatio || 1;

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
      nativeRatio = () => (getter.call(window) as number) || 1;
      Object.defineProperty(window, 'devicePixelRatio', {
        configurable: true,
        get: () => Math.min((getter.call(window) as number) || 1, renderScale()),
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

/** Whether an element is on the screen, in part at least. */
function onScreen(element: Element): boolean {
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
}

/** The phone's own painter of its screen (phone-main.tsx), once its document has loaded. */
function painterOf(frame: HTMLIFrameElement): PhonePoster | null {
  try {
    const draw = (frame.contentWindow as unknown as Partial<Record<typeof PHONE_POSTER, PhonePoster>> | null)?.[PHONE_POSTER];
    return typeof draw === 'function' ? draw : null;
  } catch {
    return null;
  }
}

/**
 * The hero phone's still picture of its screen, laid over its frame while a sweep plays: the
 * sweep pictures the page with the kit's dom-snapshot, which does not see into a frame, and
 * without it the phone's screen is empty in the bent page and ahead of the ring. One canvas for
 * the life of the frame, painted ahead (at idle, when the phone has changed and is on the screen;
 * the phone's clock changes it every second) so that a press only has to lay it down. Painted in
 * the press, it was most of that frame, and as its icons loaded it was painted again, once per
 * icon, while the page leaned in. It is kept in memory, not on the GPU (`willReadFrequently`): the
 * kit tests each canvas once by reading a pixel of it back, which waits for a GPU canvas, and
 * remembers the answer for the element, so one canvas is tested once.
 */
interface Poster {
  frame: HTMLIFrameElement;
  canvas: HTMLCanvasElement;
  /** Canvas pixels per CSS px it was painted at. */
  ratio: number;
  /** The phone has changed since it was painted (or it never was). */
  dirty: boolean;
  paintedAt: number;
  /** Over the frame, while a sweep plays: it is not painted again then, but for an image that arrives. */
  shown: boolean;
  stop: () => void;
}

let poster: Poster | null = null;

/** The poster of the hero phone that is on the page, made (and its phone watched) the first time it is asked for. */
function posterOf(): Poster | null {
  const frame = document.querySelector<HTMLIFrameElement>('iframe.td-phone-frame');
  if (poster && poster.frame !== frame) {
    poster.stop();
    poster = null;
  }
  if (!frame) return null;
  poster ??= watchPhone(frame);
  return poster;
}

/** Watches the phone's document for anything that changes its screen: a change in it, a scroll, a new size. */
function watchPhone(frame: HTMLIFrameElement): Poster {
  const canvas = document.createElement('canvas');
  canvas.className = 'td-phone-poster';
  canvas.setAttribute('aria-hidden', 'true');
  const made: Poster = { frame, canvas, ratio: 0, dirty: true, paintedAt: -Infinity, shown: false, stop: () => {} };
  const changed = () => {
    made.dirty = true;
    queuePoster();
  };
  let observer: MutationObserver | null = null;
  let watched: Window | null = null;
  const detach = () => {
    observer?.disconnect();
    observer = null;
    watched?.removeEventListener('scroll', changed, { capture: true });
    watched?.removeEventListener('resize', changed);
    watched = null;
  };
  const attach = () => {
    detach();
    try {
      const doc = frame.contentDocument;
      const win = frame.contentWindow;
      if (doc && win) {
        observer = new MutationObserver(changed);
        observer.observe(doc, { subtree: true, childList: true, attributes: true, characterData: true });
        win.addEventListener('scroll', changed, { capture: true, passive: true });
        win.addEventListener('resize', changed);
        watched = win;
      }
    } catch {
      // Not the phone's own document: nothing to watch, and it is painted at the press.
    }
    changed();
  };
  // (Before the phone's page has loaded the frame holds an empty document of its own.)
  frame.addEventListener('load', attach);
  if (painterOf(frame)) attach();
  // The phone coming on the screen while it has changed: it is painted then.
  const scrolled = () => {
    if (made.dirty) queuePoster();
  };
  window.addEventListener('scroll', scrolled, { passive: true });
  made.stop = () => {
    frame.removeEventListener('load', attach);
    window.removeEventListener('scroll', scrolled);
    detach();
  };
  return made;
}

/** Paints the poster as the phone is now. False when the phone cannot paint itself (not loaded yet). */
function paintPoster(target: Poster): boolean {
  const draw = painterOf(target.frame);
  const ctx = draw && target.canvas.getContext('2d', { willReadFrequently: true });
  if (!draw || !ctx) return false;
  const ratio = Math.min(renderScale(), window.devicePixelRatio || 1);
  const width = Math.round(SCREEN.width * ratio);
  const height = Math.round(SCREEN.height * ratio);
  if (target.canvas.width !== width || target.canvas.height !== height) {
    target.canvas.width = width;
    target.canvas.height = height;
  }
  target.ratio = ratio;
  target.dirty = false;
  target.paintedAt = performance.now();
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, SCREEN.width, SCREEN.height);
  try {
    // An image it lacked has arrived: painted again, once a frame at most while it is shown, else at idle.
    draw(ctx, () => {
      target.dirty = true;
      if (target.shown) repaintShown(target);
      else queuePoster();
    });
  } catch {
    target.dirty = true;
    return false;
  }
  return true;
}

let repaintFrame = 0;

function repaintShown(target: Poster): void {
  if (repaintFrame) return;
  repaintFrame = requestAnimationFrame(() => {
    repaintFrame = 0;
    if (target.shown && target.dirty) paintPoster(target);
  });
}

let posterQueued = false;

/** Paints the poster again at idle, if the phone has changed, is on the screen, and no sweep is playing. */
function queuePoster(): void {
  if (posterQueued || typeof window === 'undefined') return;
  posterQueued = true;
  const run = () => {
    posterQueued = false;
    const target = poster;
    if (!target?.dirty || target.shown || pending || document.hidden) return;
    if (!target.frame.isConnected) {
      posterOf();
      return;
    }
    if (!onScreen(target.frame) || !painterOf(target.frame)) return;
    // (A phone that changes all the time, a list scrolled in it, is painted at most this often.)
    const wait = target.paintedAt + POSTER_EVERY_MS - performance.now();
    if (wait > 0) {
      posterQueued = true;
      window.setTimeout(() => {
        posterQueued = false;
        queuePoster();
      }, wait);
      return;
    }
    paintPoster(target);
  };
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 1000 });
  else window.setTimeout(run, 100);
}

/**
 * Lays the phone's still picture over its frame, when the phone is on the screen, and returns what
 * takes it away. Painted ahead, it is only laid down; a phone that changed since is painted now.
 */
function coverPhone(): () => void {
  const target = posterOf();
  if (!target || !onScreen(target.frame) || !painterOf(target.frame)) return () => {};
  const stale = target.dirty || target.ratio !== Math.min(renderScale(), window.devicePixelRatio || 1);
  if (stale && !paintPoster(target)) return () => {};
  target.shown = true;
  target.frame.after(target.canvas);
  return () => {
    target.shown = false;
    target.canvas.remove();
    if (target.dirty) queuePoster();
  };
}

/**
 * Gets the sweep ready as the pointer or the focus reaches a link, where it can play: loads its
 * code, paints the phone's picture now if the phone has changed since it was last painted (on a
 * touch screen, as the finger comes down: before the press, not in it), and makes the kit's
 * first-sweep work around a link no page warmed for (`warmLinkSweep`), at idle, as a mouse or the
 * focus reaches it. Not as a finger comes down: the press follows at once, and would make it again.
 */
export function prefetchLinkSweep(event?: { currentTarget: EventTarget | null; type: string; pointerType?: string }): void {
  if (!canSweep()) return;
  void loadSweep().catch(() => {});
  const target = posterOf();
  if (target?.dirty && !target.shown && !pending && onScreen(target.frame)) paintPoster(target);
  const link = event?.currentTarget;
  const finger = event?.type === 'pointerdown' && event.pointerType !== 'mouse';
  if (link instanceof Element && !finger && !warmedLinks.has(link)) {
    capRenderScale();
    warmAround(link);
  }
}

/** Runs `run` when the page is next idle. */
function whenIdle(run: () => void): void {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 3000 });
  else window.setTimeout(run, 1200);
}

let loaded: Promise<void> | null = null;

/** The page's load event, its images loaded with it (or a while, if it never comes). */
function pageLoaded(): Promise<void> {
  loaded ??= new Promise<void>((resolve) => {
    if (document.readyState === 'complete') return resolve();
    window.addEventListener('load', () => resolve(), { once: true });
    window.setTimeout(resolve, LOAD_WAIT_MS);
  });
  return loaded;
}

/** The links the kit has made its first picture around, and those it is about to. */
const warmedLinks = new WeakSet<Element>();
const warmingLinks = new WeakSet<Element>();
let sighted: IntersectionObserver | null = null;

/**
 * Makes the kit's first-sweep work around `link` at idle, if it is still on the screen then (the
 * kit's `warmSweep`: its shaders, once for the page, and a picture of the page around the link,
 * which decodes its images and sets its text once, one step per idle period).
 */
function warmAround(link: Element): void {
  if (warmingLinks.has(link)) return;
  warmingLinks.add(link);
  whenIdle(() => {
    if (pending || !link.isConnected || !onScreen(link) || !canSweep()) {
      warmingLinks.delete(link);
      return;
    }
    loadSweep()
      .then(({ warmSweep }) => {
        warmingLinks.delete(link);
        if (!link.isConnected || warmedLinks.has(link)) return;
        warmedLinks.add(link);
        sighted?.unobserve(link);
        warmSweep(link, 'center');
      })
      .catch(() => warmingLinks.delete(link));
  });
}

/**
 * Once the page has loaded and is idle, makes ahead what the first sweep would otherwise make in
 * the frame the finger lifts, around each link that sweeps as it comes on the screen
 * (`warmAround`), and starts keeping the phone's picture painted. A phone has no hover to do it
 * on. `link` is a link that sweeps; a page asks for each of its own (the hero's and the final
 * call's are both on the home page: the warm-up made one picture, around whichever had asked last,
 * and the final call's is off the screen, so it made none at all).
 *
 * After the page's images have loaded: the kit tests each image once for whether WebGL may read
 * it, decoding it whole, and an image still loading was left out of its first picture and tested
 * in the frame of the press instead (the logo in the bar, a 1024 px PNG, took 145 ms there with
 * the CPU slowed four times).
 */
export function warmLinkSweep(link: Element | null): void {
  if (!link || typeof window === 'undefined') return;
  const begin = () => {
    // (A page opened in a tab behind: when it is first seen.)
    if (document.hidden) {
      document.addEventListener('visibilitychange', () => whenIdle(begin), { once: true });
      return;
    }
    if (!link.isConnected || !canSweep()) return;
    capRenderScale();
    // (A hero that comes back on a later page has a frame of its own: it is watched from here on.)
    posterOf();
    if (warmedLinks.has(link)) return;
    sighted ??= new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.target.isConnected) sighted?.unobserve(entry.target);
        else if (entry.isIntersecting && !warmedLinks.has(entry.target)) warmAround(entry.target);
      }
    });
    sighted.observe(link);
  };
  void pageLoaded().then(() => whenIdle(begin));
}

/**
 * Takes the stylesheet the kit writes every frame of the ring out of the page, for good. The kit
 * cuts its picture of the old page (and the lean's, also a picture of it) to what is still ahead
 * of the wave through two rules of a sheet of its own, so that the new page shows behind the wave.
 * Here the page behind the wave is this same page (the link opens another document afterwards, and
 * `change` changes nothing), so the cut shows the same page as the picture it cuts away. Each
 * write of a sheet that is in the page has the browser bring the page's styles up to date, which
 * with the site's web fonts (some 590 font faces from Google Fonts) cost Chrome about 3 ms with
 * the CPU slowed four times, twice a frame; WebKit rebuilds all of the page's style for a changed
 * sheet, a switched-off one too. The kit keeps the sheet's rules and writes on: out of the page they
 * are written to nothing, in every browser.
 */
function dropCut(): void {
  for (const css of document.querySelectorAll('style[data-sweep-cut]')) css.remove();
}

/**
 * Pauses CSS animations while a sweep plays, but for those of the pressed link (marked
 * `data-td-sweep-pressed`): with an attribute on the root, not with `pause()`, after which an
 * animation would no longer follow its `animation-play-state` (the phone's hint is paused by the
 * page that way once the visitor has touched the phone).
 */
const HOLD_CSS = ['', '::before', '::after']
  .map((pseudo) => `html[data-td-sweep-hold] :not([data-td-sweep-pressed], [data-td-sweep-pressed] *)${pseudo}`)
  .join(',\n') + ' { animation-play-state: paused !important; }';

/**
 * Pauses what moves by itself on the page while a sweep plays on a touch screen, but for the link
 * that was pressed, and returns what plays it again. While anything in its picture of the page
 * moves, the kit takes that picture again every 120 ms as the page leans in (the phone's hint turns
 * all the time on a phone), and a picture of the page is more than a frame on a phone.
 */
function holdAnimations(link: Element): () => void {
  if (!onTouch()) return () => {};
  const root = document.documentElement;
  if (!document.querySelector('style[data-td-sweep-hold]')) {
    const css = document.createElement('style');
    css.setAttribute('data-td-sweep-hold', '');
    css.textContent = HOLD_CSS;
    document.head.appendChild(css);
  }
  link.setAttribute('data-td-sweep-pressed', '');
  root.setAttribute('data-td-sweep-hold', '');
  // What a script animates (the hint's dot) is paused one by one: nothing else plays it.
  const held: Animation[] = [];
  try {
    for (const animation of document.getAnimations()) {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      if (animation instanceof CSSAnimation || animation instanceof CSSTransition) continue;
      if (animation.playState !== 'running' || !target || link.contains(target)) continue;
      animation.pause();
      held.push(animation);
    }
  } catch {
    // Nothing depends on it.
  }
  return () => {
    root.removeAttribute('data-td-sweep-hold');
    link.removeAttribute('data-td-sweep-pressed');
    for (const animation of held) if (animation.playState === 'paused') animation.play();
  };
}

/** What the readout (`?sweepfps`) shows of how the sweep is set up here. */
function sweepFacts(): string[] {
  return [
    `dpr ${nativeRatio()} -> ${window.devicePixelRatio} (cap ${renderScale()}, ${onTouch() ? 'touch' : 'mouse'})`,
    `look ${sweepLook() || 'default'}  web fonts ${document.querySelector('link[href^="https://fonts.googleapis.com/css2"]') ? 'on' : 'off'}  early end ${onIOS() && !sweepLook() ? 'on' : 'off'}`,
    `cut sheet ${document.querySelector('style[data-sweep-cut]') ? 'in the page' : 'out'}  hold ${document.documentElement.hasAttribute('data-td-sweep-hold') ? 'on' : 'off'}  poster ${poster?.canvas.isConnected ? `${poster.canvas.width}x${poster.canvas.height}` : '-'}`,
  ];
}

/** The link a press is on its way to, while its sweep plays: one at a time, across every link that sweeps. */
let pending: { cancel: () => void } | null = null;

// Leaving the page (or its being put in the back-forward cache), or the site moving to another of
// its pages (Back, a link of its own), drops a sweep still playing: the link must not open later.
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => pending?.cancel());
  subscribe(() => {
    pending?.cancel();
    // The page that comes may have no hero: its phone's poster, and what watches the phone, go
    // with it (once the new page is there).
    whenIdle(() => {
      if (poster && !poster.frame.isConnected) {
        poster.stop();
        poster = null;
      }
    });
  });
}

/** This device was too slow for a sweep once: the links open as plain links from then on (in this tab). */
const SLOW_KEY = 'td:link-sweep-slow';
let slowDevice: boolean | null = null;

function tooSlowHere(): boolean {
  if (slowDevice === null) {
    try {
      slowDevice = window.sessionStorage.getItem(SLOW_KEY) === '1';
    } catch {
      slowDevice = false;
    }
  }
  return slowDevice;
}

function rememberSlow(): void {
  // (A readout, `?sweepfps`, measures every press.)
  if (SWEEP_FPS) return;
  slowDevice = true;
  try {
    window.sessionStorage.setItem(SLOW_KEY, '1');
  } catch {
    // Remembered for this page only.
  }
}

/**
 * Watches the first frames of a sweep while the page leans in: calls `tooSlow` if they come too
 * slowly to look smooth, else `fine`, at the latest `limit` ms after `since` (the sweep can only
 * be stopped while the page leans in: see `onSweepLinkClick`). Returns what stops watching.
 */
function watchFrames(since: number, limit: number, tooSlow: () => void, fine: () => void): () => void {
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
    if (slowFrame || frames.length >= WATCHED_FRAMES || now - since >= limit) {
      const median = [...frames].sort((a, b) => a - b)[frames.length >> 1] ?? 0;
      if (slowFrame || median > SLOW_MEDIAN_MS) tooSlow();
      else fine();
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

let ios: boolean | null = null;

/** iOS, where every browser is WebKit (an iPad says it is a Mac, but has a touch screen). */
function onIOS(): boolean {
  ios ??= /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios;
}

/**
 * Hands `caught` the view transition the kit starts next, and returns what stops listening. The
 * kit keeps it to itself; ending it is the browser's own way out, which the kit follows (its
 * transition "ended by the browser itself while the wave ran").
 */
function catchTransition(caught: (transition: ViewTransition) => void): () => void {
  const start = document.startViewTransition;
  if (typeof start !== 'function') return () => {};
  const own = Object.prototype.hasOwnProperty.call(document, 'startViewTransition');
  const release = () => {
    if (own) document.startViewTransition = start;
    else delete (document as { startViewTransition?: unknown }).startViewTransition;
  };
  document.startViewTransition = ((...args: Parameters<Document['startViewTransition']>) => {
    release();
    const transition = start.apply(document, args);
    caught(transition);
    return transition;
  }) as Document['startViewTransition'];
  return release;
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
  if (!link.href || (link.target && link.target !== '_self') || !canSweep() || tooSlowHere()) return;
  event.preventDefault();
  const href = link.href;
  capRenderScale();
  const probe = SWEEP_FPS ? probeSweep(sweepFacts) : null;

  let uncover = () => {};
  let resume = () => {};
  let uncatch = () => {};
  /** iOS: when the ring began, once the view transition has been ended early (`shortTurn`). */
  let ringAt = 0;
  let watcher: MutationObserver | null = null;
  let stopFrames = () => {};
  const timers: number[] = [];
  // What the kit waits on while the page leans in. Failing it is the kit's own way to stop a sweep
  // at once ("the work failed: the page is let go and nothing turns"): its lean, its canvases and
  // the inert link all go. A key, which ends a turn, does nothing before the ring, and a sweep left
  // to play on behind a link that has opened stutters on, with nothing here holding it light.
  let settle: (go: boolean) => void = () => {};
  const work = new Promise<void>((resolve, reject) => {
    settle = (go) => (go ? resolve() : reject(new Error('The sweep was stopped.')));
  });
  work.catch(() => {});
  const finish = () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    watcher?.disconnect();
    stopFrames();
    // (Once the ring has begun this changes nothing: the kit has its work by then.)
    settle(false);
    uncatch();
    uncover();
    resume();
    probe?.stop();
    pending = null;
  };
  const current = {
    cancel: finish,
    open: () => {
      if (pending !== current) return;
      finish();
      if (probe) {
        probe.note('the link opens now (not followed: ?sweepfps)');
        return;
      }
      // (The link has gone with its page: what it led to is no longer asked for.)
      if (link.isConnected) window.location.assign(href);
    },
  };
  pending = current;
  timers.push(window.setTimeout(current.open, LOAD_LIMIT_MS));

  /**
   * iOS: ends the kit's view transition once the ring has begun and the page has let go of its
   * lean. While a view transition is up WebKit takes 50 ms or more over each frame of this page
   * (measured in the iOS 27 simulator: 18 frames a second, against 60 once it has ended, and 60
   * with the page's web fonts taken out, which no layer of the transition explains), while the
   * kit's own demo page runs smoothly on the same phone. The transition only shows this same page
   * behind the ring here, so the ring goes on over the page itself, as it does once its front has
   * left the screen. What it costs: the pressed link is no longer kept over the ring from then on,
   * and the ring bends it as it bends the page.
   */
  const shortTurn = (transition: ViewTransition) => {
    transition.ready.then(
      () => {
        const ready = performance.now();
        timers.push(
          window.setTimeout(() => {
            if (pending !== current) return;
            ringAt = ready;
            probe?.note('the view transition ends (iOS)');
            transition.skipTransition();
          }, IOS_LET_GO_MS + 20),
        );
      },
      () => {},
    );
  };

  loadSweep()
    .then(({ sweepPage, sweepFrom }) => {
      if (pending !== current) return;
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.length = 0;
      const startedAt = performance.now();
      uncover = coverPhone();
      resume = holdAnimations(link);
      // iOS: the ring's view transition ends as soon as the page has let go of its lean (see
      // `shortTurn` below), and the page lets go a little sooner.
      const short = onIOS() && !sweepLook();
      if (short) uncatch = catchTransition((transition) => shortTurn(transition));
      const played = sweepPage({
        ...sweepFrom(link, 'center'),
        colors,
        tune: short ? { gather: GATHER_MS, letGo: IOS_LET_GO_MS } : { gather: GATHER_MS },
        work,
        // Another page: nothing of it can be behind the ring, so this page stays as it is.
        change: () => {},
      });
      probe?.started(played);
      if (!played) {
        current.open();
        return;
      }
      dropCut();
      // Too slow: the sweep stops where it is and the link opens, and later presses open their links
      // at once. (Decided while the page leans in, `GATHER_MS`: after that the kit cannot be stopped.)
      const giveUp = () => {
        probe?.note('too slow: the sweep stops, and the link opens');
        rememberSlow();
        current.open();
      };
      // The press itself took long (the first pictures of a large page on a slow device): what follows would stutter.
      if (performance.now() - startedAt > SLOW_START_MS) {
        giveUp();
        return;
      }
      stopFrames = watchFrames(startedAt, GATHER_MS - WATCH_MARGIN_MS, giveUp, () => settle(true));
      // The kit makes the link inert as the turn begins and gives it back once the ring's front has
      // left the screen (or a press or a key has ended the turn): then the link opens. (On iOS it
      // gives it back as the transition ends early: the link opens when the ring would have left.)
      let held = link.inert;
      watcher = new MutationObserver(() => {
        if (link.inert) held = true;
        else if (held && ringAt) timers.push(window.setTimeout(current.open, Math.max(0, ringAt + IOS_RING_MS - performance.now())));
        else if (held) current.open();
      });
      watcher.observe(link, { attributes: true, attributeFilter: ['inert'] });
      timers.push(window.setTimeout(current.open, OPEN_LIMIT_MS));
    })
    .catch(current.open);
}
