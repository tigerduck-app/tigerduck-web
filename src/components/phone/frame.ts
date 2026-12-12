import type { Locale } from '@/lib/locale';

/**
 * The phone mock runs in its own document (phone/index.html), which the hero frames at the
 * iPhone's 402 x 874 points and scales to fit. The liquid glass measures and pictures the page in
 * CSS pixels, so it must see an unscaled screen: inside the frame it does. The hero tells the
 * phone the site's language and theme through this message; both documents share one origin.
 */
export const PHONE_SRC = '/phone/';
export const PHONE_MESSAGE = 'td-phone';

export interface PhoneState {
  locale: Locale;
  dark: boolean;
}

export interface PhoneMessage extends PhoneState {
  type: typeof PHONE_MESSAGE;
}

/**
 * The name under which the phone's document offers a picture of itself (`PhonePoster`). The kit's
 * page pictures (its dom-snapshot) do not see into a frame, so the sweep of the hero's store
 * links (src/lib/linkSweep.ts) lays this picture over the frame while it plays.
 */
export const PHONE_POSTER = '__tdPhonePoster';

/** Paints the phone's screen into `ctx` (CSS px of the screen); calls `onStale` when an image it lacked has loaded. */
export type PhonePoster = (ctx: CanvasRenderingContext2D, onStale: () => void) => void;

/** The URL the hero frames, carrying the state for the first paint. */
export function phoneUrl({ locale, dark }: PhoneState): string {
  return `${PHONE_SRC}?lang=${locale}&theme=${dark ? 'dark' : 'light'}`;
}

export function isPhoneMessage(data: unknown): data is PhoneMessage {
  if (!data || typeof data !== 'object') return false;
  const message = data as Partial<PhoneMessage>;
  return message.type === PHONE_MESSAGE && (message.locale === 'zh' || message.locale === 'en') && typeof message.dark === 'boolean';
}
