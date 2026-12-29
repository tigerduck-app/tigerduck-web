/**
 * Writes src/data/versions.json, the version each store has now. TestFlight tells its own to
 * nobody, so it has none. A store that does not answer keeps the version the file has, and the run
 * ends as failed for someone to look.
 * Run by .github/workflows/versions.yaml, or: node scripts/sync-versions.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { appStoreVersion, fdroidVersion, googlePlayVersion } from './versions.mjs';

const OUTPUT = new URL('../src/data/versions.json', import.meta.url);
const SOURCES = {
  apple: ['https://itunes.apple.com/lookup?id=6761084888&country=tw', appStoreVersion],
  android: ['https://play.google.com/store/apps/details?id=org.ntust.app.tigerduck&hl=en&gl=TW', googlePlayVersion],
  fdroid: ['https://f-droid.org/api/v1/packages/org.ntust.app.tigerduck.fdroid', fdroidVersion],
};

const versions = JSON.parse(await readFile(OUTPUT, 'utf8'));
let failed = 0;
await Promise.all(
  Object.entries(SOURCES).map(async ([channel, [url, read]]) => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      versions[channel] = read(await response.text());
    } catch (error) {
      failed++;
      console.error(String(error));
    }
  }),
);
await writeFile(OUTPUT, `${JSON.stringify(versions, null, 2)}\n`);
console.log(versions);
if (failed) process.exit(1);
