/** Reads a store's current version out of what the store answers. Each returns `1.2.3`, or throws. */

const VERSION = /^\d+(?:\.\d+)+$/;

function plain(version, store) {
  const number = String(version ?? '').replace(/^v/, '').replace(/-fdroid$/, '');
  if (!VERSION.test(number)) throw new Error(`${store}: no version in the answer (${JSON.stringify(version)})`);
  return number;
}

/** https://itunes.apple.com/lookup */
export function appStoreVersion(text) {
  return plain(JSON.parse(text).results?.[0]?.version, 'App Store');
}

/**
 * The app's page on Google Play, which has no public API: in the page's data the version comes right
 * before the Android versions it is for, `[[["4.1.1"]],[[[36]]…`.
 */
export function googlePlayVersion(html) {
  const found = new Set([...html.matchAll(/\[\[\["(\d+(?:\.\d+)+)"\]\],\[\[\[\d+\]/g)].map((m) => m[1]));
  // Two of them would be another app's as well: better none than the wrong one.
  return plain(found.size === 1 ? [...found][0] : [...found], 'Google Play');
}

/** https://f-droid.org/docs/All_our_APIs: the version F-Droid offers, which may not be its newest. */
export function fdroidVersion(text) {
  const { suggestedVersionCode, packages } = JSON.parse(text);
  return plain(packages?.find((p) => p.versionCode === suggestedVersionCode)?.versionName, 'F-Droid');
}
