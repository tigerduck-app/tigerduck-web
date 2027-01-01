/**
 * Tiny pushState router for a handful of pages.
 * No dependencies. Listens to popstate plus a custom 'td:navigate' event
 * so in-app Link clicks don't trigger a full page load.
 *
 * It also owns the window's scroll position across pages: see "Scroll memory" below.
 */

export const NAV_EVENT = 'td:navigate';

/** The English pages have the same addresses after this one; all others are Chinese. */
const ENGLISH = /^\/en(?=\/|$)/;

export const isEnglish = (pathname: string) => ENGLISH.test(pathname);
/** The address of a page in one of the languages: `/terms` and `/en/terms`, `/` and `/en/`. */
export const addressIn = (locale: 'zh' | 'en', path: string) => (locale === 'en' ? `/en${path}` : path);

/** A shared class table, whose address carries a student ID and courses (index.html and public/_headers know it too). */
export const isShared = () => /^\/+(en\/+)*t\//i.test(window.location.pathname);

/** The page on screen, the same in both languages. */
export function getPath(): string {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.pathname.replace(ENGLISH, '') || '/';
  // Drop trailing slashes so '/tigersync/' and '/tigersync' are one route.
  // Native WebViews sometimes append one to the URL they load.
  if (raw.length <= 1) return raw;
  return raw.replace(/\/+$/, '') || '/';
}

/* ---------- Scroll memory ----------
 *
 * The browser's own restoration (`history.scrollRestoration = 'auto'`) does not know when a
 * pushState page has rendered: on back or forward the page it returns to was painted at the top
 * first and moved to the saved offset a moment later. The router restores instead. Every history
 * entry carries a key in `history.state`, and each entry's offset is remembered under its key.
 *
 * The page on screen is the one React last committed (`shownKey`, `shownPath`), which can trail
 * the URL: until a popstate's page commits, the old page is still there, so offsets are noted
 * under the key of the page they were read from, never the newest URL's. `applyRouteScroll()`,
 * which useRoute runs in a layout effect with the committed path, then puts the new page where its
 * entry was left (else at its #hash target, else the top) before the browser paints it. A history
 * change that keeps the same page on screen is placed at once.
 *
 * Offsets outlive the document in session storage, saved when the page is hidden or left and
 * merged with what other documents of the tab saved. Where session storage is unavailable nothing
 * would outlive the document, so restoration stays the browser's ('auto') for a reload or a return
 * from another site; back and forward are still placed here before the paint, and the browser's
 * own restore then finds the page already where it puts it.
 */

const ENTRY_KEY = 'tdEntry';
const STORAGE_KEY = 'td-scroll-offsets';
/** Offsets kept, in memory and in storage: the most recent entries'. */
const MAX_SAVED = 50;

/** Entry key to offset, oldest first. */
const offsets = new Map<string, number>();
/**
 * Keys this document noted since it last saved: the only ones it writes back, as another document
 * of the tab (one left for another site, or kept in the back-forward cache) may have saved newer.
 */
const touched = new Set<string>();
/** The entry whose page is on screen ('' while unknown) and that page's path (null before the first commit). */
let shownKey = '';
let shownPath: string | null = null;
let storage: Storage | null = null;

function entryKey(state: unknown): string | null {
  const key = (state as Record<string, unknown> | null)?.[ENTRY_KEY];
  return typeof key === 'string' ? key : null;
}

function newKey(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** The current entry's key; an entry without one gets one, the rest of its state kept. */
function ensureEntryKey(): string {
  const existing = entryKey(window.history.state);
  if (existing) return existing;
  const key = newKey();
  window.history.replaceState({ ...(window.history.state as object | null), [ENTRY_KEY]: key }, '');
  return key;
}

/** Most recent last; past MAX_SAVED the oldest are dropped. */
function remember(key: string, offset: number): void {
  if (!key) return;
  offsets.delete(key);
  offsets.set(key, offset);
  touched.add(key);
  for (const old of offsets.keys()) {
    if (offsets.size <= MAX_SAVED) break;
    offsets.delete(old);
    touched.delete(old);
  }
}

function hashTarget(): HTMLElement | null {
  let id = '';
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    // A malformed escape names no element.
  }
  return id ? document.getElementById(id) : null;
}

/**
 * Shows `key`'s entry: back at its offset, else at the #hash target, else at the top. On the
 * first load a page with neither stays where the browser put it.
 */
function place(key: string, firstLoad: boolean): void {
  shownKey = key;
  const offset = offsets.get(key);
  if (offset !== undefined) {
    // Instant whatever the CSS says: a glide from elsewhere is the jump this replaces.
    window.scrollTo({ top: offset, behavior: 'instant' });
    return;
  }
  const target = hashTarget();
  if (target) target.scrollIntoView();
  else if (!firstLoad) window.scrollTo(0, 0);
}

function onHistoryChange(): void {
  // Nothing committed yet: the first commit places the page.
  if (shownPath === null) return;
  const key = entryKey(window.history.state);
  // The phone's full-screen entry copies its page's state, key included: same page, same offset.
  if (key === shownKey) return;
  const samePage = getPath() === shownPath;
  if (!key && samePage) {
    // A #hash link the browser followed itself: a keyless entry on the same page, already
    // scrolled to its target. The last scroll event holds the offset it left.
    shownKey = ensureEntryKey();
    return;
  }
  // The page on screen has not changed or moved (a browser restores, if at all, after popstate):
  // this is where it was left.
  remember(shownKey, window.scrollY);
  const next = key ?? ensureEntryKey();
  // The same page is placed at once; another page renders first, and its commit places it.
  if (samePage) place(next, false);
}

function onScroll(): void {
  if (shownPath === null) return;
  // A #hash link may scroll before its popstate or hashchange arrives.
  if (entryKey(window.history.state) !== shownKey && getPath() === shownPath) onHistoryChange();
  remember(shownKey, window.scrollY);
}

function readSaved(): Map<string, number> {
  const saved = new Map<string, number>();
  let raw: unknown;
  try {
    raw = JSON.parse(storage?.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    // Unreadable: start over, so the next save writes over it.
    return saved;
  }
  if (!Array.isArray(raw)) return saved;
  for (const pair of raw) {
    if (Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'number') saved.set(pair[0], pair[1]);
  }
  return saved;
}

/** Saves the offsets for a reload or a return to this tab: run when the page is hidden or left. */
function persist(): void {
  if (!shownKey || !storage) return;
  remember(shownKey, window.scrollY);
  try {
    // Merged into what the tab holds, not in place of it.
    const saved = readSaved();
    for (const key of touched) {
      const offset = offsets.get(key);
      saved.delete(key);
      if (offset !== undefined) saved.set(key, offset);
    }
    storage.setItem(STORAGE_KEY, JSON.stringify([...saved].slice(-MAX_SAVED)));
    touched.clear();
  } catch {
    // Full, or unreadable: the offsets last as long as this document.
  }
}

function openStorage(): Storage | null {
  try {
    const opened = window.sessionStorage;
    opened.getItem(STORAGE_KEY);
    return opened;
  } catch {
    // Blocked (a privacy setting, a sandboxed frame).
    return null;
  }
}

/**
 * Puts the page React has just committed for `path` where its entry was left, else at its #hash
 * target, else at the top. useRoute runs it in a layout effect: after the page has rendered and
 * before it is painted.
 */
export function applyRouteScroll(path: string): void {
  const firstLoad = shownPath === null;
  if (path !== getPath()) {
    // Committed behind the URL: a newer change is on its way, and its own commit places it.
    // Until then the page on screen belongs to no entry known here, and nothing is noted.
    shownPath = path;
    shownKey = '';
    return;
  }
  const key = ensureEntryKey();
  // Placed already (StrictMode runs a layout effect twice on mount).
  if (path === shownPath && key === shownKey) return;
  shownPath = path;
  place(key, firstLoad);
}

if (typeof window !== 'undefined') {
  storage = openStorage();
  if (storage && 'scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  try {
    for (const [key, offset] of readSaved()) offsets.set(key, offset);
  } catch {
    // Unreadable: nothing to restore from storage.
  }
  ensureEntryKey();
  // Registered at import, ahead of any subscriber, so the offset is noted before a page changes.
  window.addEventListener('popstate', onHistoryChange);
  window.addEventListener('hashchange', onHistoryChange);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pagehide', persist);
  // A hidden tab may be discarded without a pagehide (iOS does).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') persist();
  });
}

/**
 * Goes to `to`. `inPlace` renames the entry on screen instead, its offset kept: for a page that
 * shows another of its own views (the privacy policy of another platform) where the reader is.
 */
export function navigate(to: string, opts: { replace?: boolean; inPlace?: boolean } = {}): void {
  if (typeof window === 'undefined') return;
  const current = window.location.pathname + window.location.search + window.location.hash;
  // Both are about the page on screen: once the next one is on its way, the entry is no longer that page's.
  if ((current === to || opts.inPlace) && ensureEntryKey() !== shownKey) return;
  if (current === to) {
    if (opts.inPlace) return;
    // As a browser does for a link to where it is: back to the #hash target, or the top.
    offsets.delete(shownKey);
    place(shownKey, false);
    return;
  }
  if (opts.inPlace) {
    window.history.replaceState(window.history.state, '', to);
    shownPath = getPath();
    window.dispatchEvent(new Event(NAV_EVENT));
    return;
  }
  remember(shownKey, window.scrollY);
  const key = newKey();
  const state = { [ENTRY_KEY]: key };
  if (opts.replace) {
    window.history.replaceState(state, '', to);
  } else {
    window.history.pushState(state, '', to);
  }
  // The same page (a #hash on it): no render to wait for.
  if (getPath() === shownPath) place(key, false);
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function subscribe(cb: (event: Event) => void): () => void {
  window.addEventListener('popstate', cb);
  window.addEventListener(NAV_EVENT, cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener(NAV_EVENT, cb);
  };
}
