/**
 * Tiny pushState router for a handful of pages.
 * No dependencies. Listens to popstate plus a custom 'td:navigate' event
 * so in-app Link clicks don't trigger a full page load.
 *
 * It also owns the window's scroll position across pages: see "Scroll memory" below.
 */

const NAV_EVENT = 'td:navigate';

export function getPath(): string {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.pathname || '/';
  // Drop trailing slashes so '/tigersync/' and '/tigersync' are one route.
  // Native WebViews sometimes append one to the URL they load.
  if (raw.length <= 1) return raw;
  return raw.replace(/\/+$/, '') || '/';
}

/**
 * Segment match for nested routes, e.g.
 *   matchSegment('/help/receive-mail/android', '/help/receive-mail') -> 'android'
 *   matchSegment('/help/receive-mail', '/help/receive-mail')         -> ''
 *   matchSegment('/help/receive-mail/a/b', '/help/receive-mail')     -> null
 *   matchSegment('/tigersync', '/help/receive-mail')                 -> null
 *   matchSegment('/help/receive-mail/%', '/help/receive-mail')       -> null
 * Returns null when the prefix doesn't match or more than one segment follows,
 * so callers can fall through to their usual not-found handling.
 */
export function matchSegment(path: string, prefix: string): string | null {
  if (path === prefix) return '';
  if (!path.startsWith(`${prefix}/`)) return null;
  const rest = path.slice(prefix.length + 1);
  if (rest === '' || rest.includes('/')) return null;
  try {
    return decodeURIComponent(rest);
  } catch {
    // A malformed percent-escape ('/help/receive-mail/%') is not a route we
    // serve, and this runs during render — fall through to the caller's
    // not-found handling instead of throwing and blanking the whole SPA.
    return null;
  }
}

/* ---------- Scroll memory ----------
 *
 * The browser's own restoration (`history.scrollRestoration = 'auto'`) does not know when a
 * pushState page has rendered: on back or forward the page it returns to was painted at the top
 * first (the old route change also scrolled every new path to 0) and moved to the saved offset a
 * moment later. The router restores instead. Every history entry carries a key in
 * `history.state`, each entry's offset is remembered under its key, and `applyRouteScroll()`,
 * which useRoute runs in a layout effect, puts the page back once it has rendered and before the
 * browser paints it. A new page starts at its #hash target, or else at the top.
 */

const ENTRY_KEY = 'tdEntry';
const STORAGE_KEY = 'td-scroll-offsets';
/** Offsets kept for a reload, or a return from another site, in this tab. */
const MAX_SAVED = 50;

const offsets = new Map<string, number>();
let currentKey = '';
let currentPath = '/';
/** What the next route render does with the scroll: restore the entry's offset, start the page fresh, or leave it. */
let pending: 'restore' | 'start' | null = null;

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

/** Most recent last, so the oldest go first when the offsets are saved. */
function remember(key: string, offset: number): void {
  offsets.delete(key);
  offsets.set(key, offset);
}

/** Without a render to wait for (the path stayed), the scroll is applied at once. */
function settle(path: string): void {
  const changed = path !== currentPath;
  currentPath = path;
  if (!changed) applyRouteScroll();
}

function onHistoryChange(): void {
  const key = entryKey(window.history.state);
  // The phone's full-screen entry copies its page's state, key included: same page, same offset.
  if (key === currentKey) return;
  const path = getPath();
  // A #hash link the browser followed itself makes a keyless entry on the same page and has
  // scrolled to its target already; the last scroll event holds the offset it left.
  const hashLink = !key && path === currentPath;
  // Restoration is manual, so nothing has moved yet: this is the offset the visitor left.
  if (!hashLink) remember(currentKey, window.scrollY);
  currentKey = key ?? ensureEntryKey();
  pending = key ? 'restore' : hashLink ? null : 'start';
  settle(path);
}

function onScroll(): void {
  // A #hash link may scroll before its popstate or hashchange arrives.
  if (entryKey(window.history.state) !== currentKey) onHistoryChange();
  remember(currentKey, window.scrollY);
}

function saveOffsets(): void {
  remember(currentKey, window.scrollY);
  try {
    const recent = [...offsets].slice(-MAX_SAVED);
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(recent)));
  } catch {
    // Storage can be off or full; a reload then starts at the top.
  }
}

function loadOffsets(): void {
  try {
    const saved: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '{}');
    if (!saved || typeof saved !== 'object') return;
    for (const [key, offset] of Object.entries(saved)) {
      if (typeof offset === 'number') offsets.set(key, offset);
    }
  } catch {
    // Unreadable or blocked storage: nothing to restore.
  }
}

/**
 * Puts the window where the latest route change wants it: back at the entry's offset after back
 * or forward, at the #hash target or the top on a new page. useRoute runs it in a layout effect,
 * after the page has rendered and before it is painted; it acts once per change.
 */
export function applyRouteScroll(): void {
  const intent = pending;
  pending = null;
  if (!intent) return;
  const offset = intent === 'restore' ? offsets.get(currentKey) : undefined;
  if (offset !== undefined) {
    // Instant whatever the CSS says: a glide from elsewhere is the jump this replaces.
    window.scrollTo({ top: offset, behavior: 'instant' });
    return;
  }
  let id = '';
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    // A malformed escape names no element.
  }
  const target = id ? document.getElementById(id) : null;
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}

if (typeof window !== 'undefined') {
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  loadOffsets();
  currentKey = ensureEntryKey();
  currentPath = getPath();
  // A reload, or a return from another site that did not keep this page: back where it was.
  if (offsets.has(currentKey)) pending = 'restore';
  // Registered at import, ahead of any subscriber, so the offset is noted before a page changes.
  window.addEventListener('popstate', onHistoryChange);
  window.addEventListener('hashchange', onHistoryChange);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pagehide', saveOffsets);
}

export function navigate(to: string, opts: { replace?: boolean } = {}): void {
  if (typeof window === 'undefined') return;
  const current = window.location.pathname + window.location.search + window.location.hash;
  if (current === to) return;
  remember(currentKey, window.scrollY);
  currentKey = newKey();
  const state = { [ENTRY_KEY]: currentKey };
  if (opts.replace) {
    window.history.replaceState(state, '', to);
  } else {
    window.history.pushState(state, '', to);
  }
  pending = 'start';
  settle(getPath());
  window.dispatchEvent(new Event(NAV_EVENT));
}

export function subscribe(cb: () => void): () => void {
  window.addEventListener('popstate', cb);
  window.addEventListener(NAV_EVENT, cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener(NAV_EVENT, cb);
  };
}
