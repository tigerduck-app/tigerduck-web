import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deleteAccount } from '../src/lib/deleteAccount.ts';
import { enPolicy } from '../src/lib/privacy/en.ts';
import { POLICY_PLATFORMS, policyPlatform } from '../src/lib/privacy/platforms.ts';
import { zhPolicy } from '../src/lib/privacy/zh.ts';
import { terms } from '../src/lib/terms.ts';
import { tigerSync } from '../src/lib/tigerSync.ts';

/** What a block is, without its words: its kind and how many items it holds. */
const shape = (block) => {
  const [kind] = ['p', 'h', 'ul', 'ol', 'rows', 'flow', 'action'].filter((k) => k in block);
  return Array.isArray(block[kind]) ? `${kind}${block[kind].length}` : kind;
};
const textOf = (sections) => JSON.stringify(sections);
const links = (sections) => [...textOf(sections).matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);

for (const platform of POLICY_PLATFORMS) {
  const zh = zhPolicy(platform);
  const en = enPolicy(platform);

  test(`${platform}: Chinese and English say the same things in the same order`, () => {
    assert.deepEqual(
      zh.map((s) => [s.id, ...s.blocks.map(shape)]),
      en.map((s) => [s.id, ...s.blocks.map(shape)]),
    );
    assert.deepEqual(links(zh), links(en));
  });

  test(`${platform}: every id is unique and every link inside the page leads somewhere`, () => {
    const ids = zh.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const link of links(zh).filter((l) => l.startsWith('#'))) assert.ok(ids.includes(link.slice(1)), link);
  });

  test(`${platform}: no text is empty, doubled or left with a hole from a condition`, () => {
    assert.doesNotMatch(textOf(zh).replaceAll(/C○○?[一五]+/g, ''), /[\u4e00-\u9fff][A-Za-z0-9]|[A-Za-z0-9][\u4e00-\u9fff]/, 'a space between Chinese and Latin');
    for (const text of [textOf(zh), textOf(en)]) assert.doesNotMatch(text, /undefined|""|，，|。。|、、|，。| {2}|\.\.| ,/);
  });
}

test('a platform is told nothing about services it does not use', () => {
  const never = {
    ios: /FCM|Firebase|Android|Wear OS|F-Droid/,
    macos: /FCM|Firebase|Android|Wear OS|F-Droid|APNs|push token|推播 Token|相機|Camera/,
    android: /APNs|MetricKit|Keychain|鑰匙圈|Apple Watch|F-Droid/,
    fdroid: /APNs|MetricKit|Keychain|鑰匙圈|Apple Watch|Firebase|FCM|Wear OS|筆友|[Pp]en pal/,
  };
  for (const [platform, words] of Object.entries(never)) {
    assert.doesNotMatch(textOf([zhPolicy(platform), enPolicy(platform)]), words, platform);
  }
});

test('the address names the platform, and without one the device does', () => {
  assert.equal(policyPlatform('/privacy-policy/fdroid', 'ios'), 'fdroid');
  assert.equal(policyPlatform('/privacy-policy/FDroid', 'ios'), 'fdroid');
  assert.equal(policyPlatform('/privacy-policy', 'android'), 'android');
  assert.equal(policyPlatform('/privacy-policy', 'mac'), 'macos');
  assert.equal(policyPlatform('/privacy-policy', 'desktop'), 'ios');
  assert.equal(policyPlatform('/privacy-policy/nothing', 'android'), 'android');
});

const pages = [
  ...POLICY_PLATFORMS.map((p) => [`privacy policy ${p}`, zhPolicy(p), enPolicy(p)]),
  ['Delete Account', deleteAccount.zh.sections, deleteAccount.en.sections],
  ['TigerSync', tigerSync.zh.sections, tigerSync.en.sections],
  ['Terms of Service', terms.zh.sections, terms.en.sections],
];
test('no section holds the same block twice (the page keys blocks by their words)', () => {
  for (const [name, ...locales] of pages) {
    for (const { id, blocks } of locales.flat()) {
      assert.equal(new Set(blocks.map((b) => JSON.stringify(b))).size, blocks.length, `${name} #${id}`);
    }
  }
});
test('Delete Account, TigerSync and the Terms of Service say the same things in Chinese and English', () => {
  for (const { zh, en } of [deleteAccount, tigerSync, terms]) {
    assert.deepEqual(
      zh.sections.map((s) => [s.id, ...s.blocks.map(shape)]),
      en.sections.map((s) => [s.id, ...s.blocks.map(shape)]),
    );
    assert.deepEqual(links(zh.sections), links(en.sections));
  }
});
