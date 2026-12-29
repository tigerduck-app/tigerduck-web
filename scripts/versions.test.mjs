import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { appStoreVersion, fdroidVersion, googlePlayVersion } from './versions.mjs';

test('reads the version each store answers with', () => {
  assert.equal(appStoreVersion('{"resultCount":1,"results":[{"version":"v4.2.17"}]}'), '4.2.17');
  assert.equal(googlePlayVersion('AF_initDataCallback({data:[[[["14.0"]],null,[[["4.1.1"]],[[[36]]]]]})'), '4.1.1');
  assert.equal(
    fdroidVersion('{"suggestedVersionCode":32,"packages":[{"versionName":"4.2.0-fdroid","versionCode":33},{"versionName":"4.1.1-fdroid","versionCode":32}]}'),
    '4.1.1',
  );
});

test('an answer without a version is an error, not a version', () => {
  assert.throws(() => appStoreVersion('{"resultCount":0,"results":[]}'), /App Store/);
  assert.throws(() => googlePlayVersion('<html>Varies with device</html>'), /Google Play/);
  assert.throws(() => googlePlayVersion('[[["2.0"]],[[[35]]],[[["4.1.1"]],[[[36]]]'), /Google Play/);
  assert.throws(() => fdroidVersion('{"error":"NOT_FOUND"}'), /F-Droid/);
});

test('the list the site shows has a version for each of them', async () => {
  const versions = JSON.parse(await readFile(new URL('../src/data/versions.json', import.meta.url), 'utf8'));
  for (const channel of ['apple', 'android', 'fdroid']) assert.match(versions[channel], /^\d+(\.\d+)+$/);
});
