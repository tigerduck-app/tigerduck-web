import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isDark } from '../src/lib/embed.ts';

test('the colour an app gives the page tells whether the page is dark', () => {
  for (const dark of ['#121212', '#000', '#1c1b1f', '#00f']) assert.equal(isDark(dark), true, dark);
  for (const light of ['#ffffff', '#fff', '#fef7ff', '#ff0']) assert.equal(isDark(light), false, light);
});
