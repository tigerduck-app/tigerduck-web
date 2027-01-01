/**
 * The language of a page is in its address: `/en/terms` is English, `/terms` Chinese. Only `?lang=`, which the
 * apps' web views add, outranks it.
 */

import { getForcedLocaleTag } from '@/lib/embed';
import { addressIn, getPath, isEnglish, isShared, NAV_EVENT, navigate } from '@/lib/router';

export type Locale = 'zh' | 'en';

const STORAGE_KEY = 'td-locale';

/**
 * Maps a BCP-47 tag onto a locale we actually ship ('zh-Hant', 'zh-TW', 'zh'
 * → 'zh'; 'en-US', 'en' → 'en'). Anything else returns null so the caller can
 * fall back instead of showing an empty UI.
 */
function fromTag(raw: string): Locale | null {
  const tag = raw.toLowerCase();
  if (tag.startsWith('zh')) return 'zh';
  if (tag.startsWith('en')) return 'en';
  return null;
}

function readStored(): Locale | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === 'zh' || v === 'en') return v;
  } catch {
    // localStorage may be unavailable (SSR, private browsing)
  }
  return null;
}

/** `?lang=` (used by the in-app WebView); null when absent or unsupported. */
function readForced(): Locale | null {
  const tag = getForcedLocaleTag();
  return tag ? fromTag(tag) : null;
}

/** The language the build is writing a page in (src/prerender.tsx). */
let building: Locale = 'zh';
export const buildIn = (locale: Locale) => {
  building = locale;
};

/** What the reader chose since this document was opened. */
let chosen: Locale | null = null;

export function getLocale(): Locale {
  if (typeof window === 'undefined') return building;
  // A shared class table has one address, in either language.
  return readForced() ?? (isShared() ? (chosen ?? readStored() ?? 'zh') : isEnglish(window.location.pathname) ? 'en' : 'zh');
}

/** Gives the entry on screen the address of its page in `locale`. */
function rename(locale: Locale): void {
  const query = new URLSearchParams(window.location.search);
  query.delete('lang');
  const search = query.size ? `?${query}` : '';
  navigate(addressIn(locale, getPath()) + search + window.location.hash, { inPlace: true });
}

/** To the same page in the other language, where the reader is; the choice is kept for the next visit. */
export function setLocale(locale: Locale): void {
  chosen = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore
  }
  if (isShared()) window.dispatchEvent(new Event(NAV_EVENT));
  else rename(locale);
}

// Someone who chose English is taken to the English page of a Chinese address, and whoever changed the language stays
// in it on the way back. A browser's own language decides nothing: a search engine's is English, and would never see
// the Chinese pages.
if (typeof window !== 'undefined') {
  const follow = (locale: Locale | null) => {
    if (!locale || readForced() || isShared() || getLocale() === locale) return;
    const { search, hash } = window.location;
    window.history.replaceState(window.history.state, '', addressIn(locale, getPath()) + search + hash);
  };
  follow(readStored() === 'en' ? 'en' : null);
  // Ahead of every subscriber, which are added later.
  window.addEventListener('popstate', () => follow(chosen));
}
